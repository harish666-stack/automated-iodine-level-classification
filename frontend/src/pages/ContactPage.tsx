import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { GlassCard } from '../components/GlassCard';
import { PhoneCall, Mail, Github, GraduationCap, MapPin, Send, CheckCircle2 } from 'lucide-react';

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormData = z.infer<typeof contactSchema>;

export const ContactPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    await new Promise((r) => setTimeout(r, 600)); // Simulate sending
    console.log('Contact form submitted:', data);
    setSubmitted(true);
    reset();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Header */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold uppercase tracking-wider">
          <PhoneCall className="w-4 h-4" />
          <span>Developer & Academic Contact</span>
        </div>
        <h1 className="font-outfit text-4xl font-extrabold text-white">
          Get in Touch
        </h1>
        <p className="text-slate-400 text-sm">
          Have questions regarding the colourimetric machine learning methodology or software engineering implementation?
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Developer Bio Card */}
        <GlassCard glow="sky" className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-outfit font-bold text-2xl text-white">Project Developer</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Developed as a Master of Computer Applications (MCA) capstone research project focusing on automated public health diagnostic tools using computer vision and gradient-boosted decision trees.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            
            <div className="flex items-start space-x-3 text-sm">
              <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-white block">Harish</span>
                <span className="text-xs text-slate-400">MCA Student & Full-Stack AI Engineer</span>
              </div>
            </div>

            <div className="flex items-start space-x-3 text-sm">
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-white block">Dr. M.G.R. Educational and Research Institute</span>
                <span className="text-xs text-slate-400">Chennai, Tamil Nadu, India</span>
              </div>
            </div>

            <div className="flex items-start space-x-3 text-sm">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                <Github className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-white block">GitHub Repository</span>
                <a
                  href="https://github.com/harish666-stack/automated-iodine-level-classification"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-sky-400 hover:underline"
                >
                  harish666-stack/automated-iodine-level-classification
                </a>
              </div>
            </div>

          </div>
        </GlassCard>

        {/* Contact Form */}
        <GlassCard className="space-y-6">
          <h3 className="font-outfit font-bold text-2xl text-white">Send a Message</h3>

          {submitted && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center space-x-3">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Thank you! Your message has been sent successfully.</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Your Name</label>
              <input
                type="text"
                {...register('name')}
                placeholder="John Doe"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 focus:outline-none focus:border-sky-500 text-xs"
              />
              {errors.name && <p className="text-rose-400 mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Email Address</label>
              <input
                type="email"
                {...register('email')}
                placeholder="john@example.com"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 focus:outline-none focus:border-sky-500 text-xs"
              />
              {errors.email && <p className="text-rose-400 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Subject</label>
              <input
                type="text"
                {...register('subject')}
                placeholder="Inquiry regarding iodine classification pipeline"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 focus:outline-none focus:border-sky-500 text-xs"
              />
              {errors.subject && <p className="text-rose-400 mt-1">{errors.subject.message}</p>}
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Message</label>
              <textarea
                rows={4}
                {...register('message')}
                placeholder="Your detailed message..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 focus:outline-none focus:border-sky-500 text-xs"
              />
              {errors.message && <p className="text-rose-400 mt-1">{errors.message.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-bold text-sm flex items-center justify-center space-x-2 transition-all shadow-md shadow-sky-500/20"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </GlassCard>

      </div>

    </div>
  );
};
