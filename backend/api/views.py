import os
import csv
import io
import datetime
from django.utils import timezone
from django.core.files.base import ContentFile
from django.http import HttpResponse
from django.db.models import Count, Avg
from django.contrib.auth.models import User

from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
import cv2

from .models import UserProfile, PredictionRecord
from .serializers import (
    UserSerializer, RegisterSerializer, PredictionRecordSerializer
)
from .ml_service import MLService
from .report_service import ReportService
from .permissions import IsAdminRole, IsResearcherOrAdminRole, IsOwnerOrAdmin

def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            tokens = get_tokens_for_user(user)
            user_data = UserSerializer(user).data
            return Response({
                'user': user_data,
                'tokens': tokens,
                'message': 'Registration successful'
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        if not username or not password:
            return Response({'error': 'Username and password required'}, status=status.HTTP_400_BAD_REQUEST)

        from django.contrib.auth import authenticate
        user = authenticate(username=username, password=password)

        if user is not None:
            tokens = get_tokens_for_user(user)
            user_data = UserSerializer(user).data
            return Response({
                'user': user_data,
                'tokens': tokens,
                'message': 'Login successful'
            }, status=status.HTTP_200_OK)
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

class PredictView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        if 'image' not in request.FILES:
            return Response({'error': 'No image file uploaded under field "image"'}, status=status.HTTP_400_BAD_REQUEST)

        image_file = request.FILES['image']
        image_bytes = image_file.read()

        try:
            # Execute ML Pipeline
            ml_result = MLService.predict(image_bytes)
        except Exception as e:
            return Response({'error': f'Image processing error: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        # Save Original Image to Media
        timestamp_str = datetime.datetime.now().strftime('%Y%m%d_%H%M%S_%f')
        orig_filename = f"orig_{timestamp_str}_{image_file.name}"
        proc_filename = f"proc_{timestamp_str}_{image_file.name}"

        # Encode processed image to BGR bytes
        _, proc_img_encoded = cv2.imencode('.jpg', ml_result['processed_bgr'])
        proc_bytes = proc_img_encoded.tobytes()

        # Save DB record
        record = PredictionRecord(
            user=request.user if request.user.is_authenticated else None,
            original_filename=image_file.name,
            predicted_class=ml_result['predicted_class'],
            predicted_index=ml_result['predicted_index'],
            confidence=ml_result['confidence'],
            probabilities=ml_result['probabilities'],
            features=ml_result['features'],
            processing_time_ms=ml_result['processing_time_ms']
        )
        record.original_image.save(orig_filename, ContentFile(image_bytes), save=False)
        record.processed_image.save(proc_filename, ContentFile(proc_bytes), save=True)

        serializer = PredictionRecordSerializer(record, context={'request': request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class HistoryListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        is_admin_or_researcher = False
        if hasattr(request.user, 'profile'):
            is_admin_or_researcher = request.user.profile.role in ['admin', 'researcher'] or request.user.is_superuser

        if is_admin_or_researcher and request.query_params.get('all') == 'true':
            qs = PredictionRecord.objects.all()
        else:
            qs = PredictionRecord.objects.filter(user=request.user)

        # Search filter
        search = request.query_params.get('search')
        if search:
            qs = qs.filter(original_filename__icontains=search)

        # Class filter
        cls_filter = request.query_params.get('class')
        if cls_filter and cls_filter in ['Low', 'Adequate', 'Excess']:
            qs = qs.filter(predicted_class=cls_filter)

        serializer = PredictionRecordSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

class HistoryDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]

    def get_object(self, pk):
        try:
            obj = PredictionRecord.objects.get(pk=pk)
            self.check_object_permissions(self.request, obj)
            return obj
        except PredictionRecord.DoesNotExist:
            return None

    def get(self, request, pk):
        record = self.get_object(pk)
        if not record:
            return Response({'error': 'Record not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = PredictionRecordSerializer(record, context={'request': request})
        return Response(serializer.data)

    def delete(self, request, pk):
        record = self.get_object(pk)
        if not record:
            return Response({'error': 'Record not found'}, status=status.HTTP_404_NOT_FOUND)
        
        # Admin or owner permission check
        is_admin = (request.user.is_superuser or 
                    (hasattr(request.user, 'profile') and request.user.profile.role == 'admin'))
        if not is_admin and record.user != request.user:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)

        record.delete()
        return Response({'message': 'Record deleted successfully'}, status=status.HTTP_200_OK)

class DashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        is_admin_or_researcher = False
        if hasattr(request.user, 'profile'):
            is_admin_or_researcher = request.user.profile.role in ['admin', 'researcher'] or request.user.is_superuser

        if is_admin_or_researcher and request.query_params.get('all') == 'true':
            qs = PredictionRecord.objects.all()
        else:
            qs = PredictionRecord.objects.filter(user=request.user)

        total_predictions = qs.count()
        today = timezone.now().date()
        today_predictions = qs.filter(created_at__date=today).count()

        # Class distribution
        class_counts = qs.values('predicted_class').annotate(count=Count('id'))
        dist_dict = {'Low': 0, 'Adequate': 0, 'Excess': 0}
        for item in class_counts:
            if item['predicted_class'] in dist_dict:
                dist_dict[item['predicted_class']] = item['count']

        # Averages
        avg_confidence = qs.aggregate(Avg('confidence'))['confidence__avg'] or 0.0
        avg_proc_time = qs.aggregate(Avg('processing_time_ms'))['processing_time_ms__avg'] or 0.0

        # Monthly trends (last 6 months)
        six_months_ago = timezone.now() - datetime.timedelta(days=180)
        monthly_raw = (qs.filter(created_at__gte=six_months_ago)
                       .extra(select={'month': "strftime('%%Y-%%m', created_at)"})
                       .values('month')
                       .annotate(count=Count('id'))
                       .order_by('month'))
        
        monthly_trend = [{'month': item['month'], 'count': item['count']} for item in monthly_raw]

        # Recent 5 predictions
        recent = qs[:5]
        recent_serializer = PredictionRecordSerializer(recent, many=True, context={'request': request})

        return Response({
            'total_predictions': total_predictions,
            'today_predictions': today_predictions,
            'class_distribution': dist_dict,
            'average_confidence': round(avg_confidence, 4),
            'average_processing_time_ms': round(avg_proc_time, 2),
            'monthly_trend': monthly_trend,
            'recent_predictions': recent_serializer.data
        })

class AdminStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminRole]

    def get(self, request):
        total_users = User.objects.count()
        roles_raw = UserProfile.objects.values('role').annotate(count=Count('id'))
        role_counts = {item['role']: item['count'] for item in roles_raw}

        total_scans = PredictionRecord.objects.count()
        dist_raw = PredictionRecord.objects.values('predicted_class').annotate(count=Count('id'))
        class_dist = {item['predicted_class']: item['count'] for item in dist_raw}

        users_list = UserSerializer(User.objects.all().order_by('-date_joined')[:20], many=True).data

        return Response({
            'total_users': total_users,
            'role_distribution': role_counts,
            'total_scans': total_scans,
            'class_distribution': class_dist,
            'recent_users': users_list
        })

class ExportCSVView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminRole]

    def get(self, request):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="iodine_predictions_export.csv"'

        writer = csv.writer(response)
        writer.writerow([
            'ID', 'User', 'Filename', 'Predicted Class', 'Confidence',
            'Processing Time (ms)', 'Created At'
        ])

        for rec in PredictionRecord.objects.all().order_by('-created_at'):
            writer.writerow([
                rec.id,
                rec.user.username if rec.user else 'Guest',
                rec.original_filename,
                rec.predicted_class,
                f"{rec.confidence*100:.2f}%",
                rec.processing_time_ms,
                rec.created_at.strftime('%Y-%m-%d %H:%M:%S')
            ])

        return response

class ModelInfoView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({
            "model_name": "XGBoost Classifier for Salt Iodine Level Determination",
            "accuracy": 0.9467,
            "classes": ["Low", "Adequate", "Excess"],
            "preprocessing": [
                "Resize to (224, 224)",
                "3x3 Median Blur Noise Filter",
                "LAB Color Space Conversion",
                "CLAHE Contrast Enhancement (clipLimit=1, tileGridSize=8x8)"
            ],
            "feature_extraction": [
                "RGB Channel Means & Standard Deviations",
                "HSV Channel Means",
                "Normalized 32-Bin Color Histogram Means (R, G, B)",
                "GLCM Gray-Level Co-occurrence Matrix Texture Features (Contrast, Correlation, Energy, Homogeneity)"
            ],
            "hyperparameters": {
                "n_estimators": 100,
                "max_depth": 5,
                "random_state": 42
            },
            "confusion_matrix": [
                {"actual": "Low", "predicted_low": 48, "predicted_adequate": 2, "predicted_excess": 0},
                {"actual": "Adequate", "predicted_low": 1, "predicted_adequate": 47, "predicted_excess": 2},
                {"actual": "Excess", "predicted_low": 0, "predicted_adequate": 3, "predicted_excess": 47}
            ]
        })

class DownloadPDFReportView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        try:
            record = PredictionRecord.objects.get(pk=pk)
        except PredictionRecord.DoesNotExist:
            return Response({'error': 'Record not found'}, status=status.HTTP_404_NOT_FOUND)

        pdf_bytes = ReportService.generate_prediction_pdf(record)
        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="iodine_report_{record.id}.pdf"'
        return response
