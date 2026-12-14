// js/photo.js
// The optional photo on the Report Item form. A phone photo can be several
// megabytes, but Local Storage holds only about 5 MB in total, so the photo is
// drawn smaller on a canvas and saved as a compressed JPEG.

const MAX_PHOTO_SIDE = 800;     // pixels
const PHOTO_QUALITY = 0.7;      // 0 to 1

const photoInput = document.getElementById('photo');
const photoPreview = document.getElementById('photo-preview');
const photoImage = document.getElementById('photo-image');
const submitButton = document.querySelector('#report-form [type="submit"]');

// The shrunk photo as text, or '' when there is none. Read by js/report-form.js.
let photoData = '';

function shrinkPhoto(image) {
    const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);

    const context = canvas.getContext('2d');
    // JPEG has no transparency, so put white behind see-through pictures
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', PHOTO_QUALITY);
}

function removePhoto() {
    photoData = '';
    photoInput.value = '';
    photoPreview.hidden = true;
}

async function choosePhoto() {
    const file = photoInput.files[0];
    if (!file) {
        removePhoto();
        return;
    }

    // Wait with sending until the photo is ready
    submitButton.disabled = true;
    const image = new Image();
    image.src = URL.createObjectURL(file);
    try {
        await image.decode();   // fails when the file is not a picture
        photoData = shrinkPhoto(image);
        photoImage.src = photoData;
        photoPreview.hidden = false;
        showFieldError(photoInput, '');
    } catch (error) {
        removePhoto();
        showFieldError(photoInput, 'This file can\'t be opened as a picture. Choose a JPG or PNG photo.');
    }
    URL.revokeObjectURL(image.src);
    submitButton.disabled = false;
}

photoInput.addEventListener('change', choosePhoto);
document.getElementById('photo-remove').addEventListener('click', function () {
    removePhoto();
    photoInput.focus();
});
