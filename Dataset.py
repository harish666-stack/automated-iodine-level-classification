import os
import random
import shutil
from tensorflow.keras.preprocessing.image import ImageDataGenerator, load_img, img_to_array, save_img

# =========================
# CONFIGURATION
# =========================
DATASET_PATH = "Dataset"
OUTPUT_PATH = "output"

IMG_SIZE = (224, 224)
TRAIN_TARGET = 200
TEST_TARGET = 50
SPLIT_RATIO = 0.8

CLASSES = ["Low", "Adequate", "Excess"]

# =========================
# CREATE OUTPUT DIRECTORIES
# =========================
for split in ["Train", "Test"]:
    for cls in CLASSES:
        os.makedirs(os.path.join(OUTPUT_PATH, split, cls), exist_ok=True)

# =========================
# AUGMENTATION SETTINGS
# =========================
train_datagen = ImageDataGenerator(
    rotation_range=30,
    zoom_range=0.2,
    shear_range=0.2,
    horizontal_flip=True,
    width_shift_range=0.1,
    height_shift_range=0.1,
    fill_mode='nearest'
)

# Light augmentation for test
test_datagen = ImageDataGenerator(
    rotation_range=10,
    zoom_range=0.1,
    width_shift_range=0.05,
    height_shift_range=0.05
)

# =========================
# FUNCTION: AUGMENT IMAGES
# =========================
def augment_images(image_list, class_path, save_path, datagen, target_count):
    current_count = len(image_list)
    needed = target_count - current_count

    i = 0
    while i < needed:
        for img_name in image_list:
            if i >= needed:
                break

            img_path = os.path.join(class_path, img_name)
            img = load_img(img_path, target_size=IMG_SIZE)
            x = img_to_array(img)
            x = x.reshape((1,) + x.shape)

            aug_iter = datagen.flow(x, batch_size=1)
            aug_img = next(aug_iter)[0].astype('uint8')

            new_name = f"aug_{i}_{img_name}"
            save_img(os.path.join(save_path, new_name), aug_img)

            i += 1

# =========================
# MAIN PROCESS
# =========================
for cls in CLASSES:
    class_path = os.path.join(DATASET_PATH, cls)
    images = os.listdir(class_path)

    random.shuffle(images)

    split_idx = int(len(images) * SPLIT_RATIO)
    train_imgs = images[:split_idx]
    test_imgs = images[split_idx:]

    print(f"\nProcessing {cls}")
    print(f"Train: {len(train_imgs)}, Test: {len(test_imgs)}")

    train_out = os.path.join(OUTPUT_PATH, "Train", cls)
    test_out = os.path.join(OUTPUT_PATH, "Test", cls)

    # =========================
    # COPY ORIGINAL IMAGES
    # =========================
    for img in train_imgs:
        shutil.copy(os.path.join(class_path, img), os.path.join(train_out, img))

    for img in test_imgs:
        shutil.copy(os.path.join(class_path, img), os.path.join(test_out, img))

    # =========================
    # AUGMENT TRAIN → 200
    # =========================
    print(f"Augmenting TRAIN to {TRAIN_TARGET}")
    augment_images(train_imgs, class_path, train_out, train_datagen, TRAIN_TARGET)

    # =========================
    # AUGMENT TEST → 50
    # =========================
    print(f"Augmenting TEST to {TEST_TARGET}")
    augment_images(test_imgs, class_path, test_out, test_datagen, TEST_TARGET)

print("\n✅ Full dataset pipeline completed successfully!")
