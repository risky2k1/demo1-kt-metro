$('.nav-link').on('click', function () {
    const href = $(this).attr('href');
    const $tabPanel = $('.tab-pane');
    $tabPanel.removeClass(['fade', 'show', 'active'])
    if (href === '#all') {
        $tabPanel.each(function () {
            $(this).addClass('show active')
        })
    } else {
        $tabPanel.each(function () {
            const id = '#' + $(this).attr('id');
            if (id === href) {
                $(this).addClass('show active')
            }
        })
    }
})
$('.repeater-table').repeater({
    initEmpty: false,

    show: function () {
        $(this).slideDown();
        $('.form-select').select2();
        $(this).find('[data-kt-repeater="select2"]').select2();
        $(this).find('[data-kt-repeater="datepicker"]').flatpickr({
            dateFormat: "d/m/Y",
        });
    },
    hide: function (deleteElement) {
        $(this).slideUp(deleteElement);
    },
    ready: function () {
        // Init select2
        $('[data-kt-repeater="select2"]').select2();

        // Init flatpickr
        $('[data-kt-repeater="datepicker"]').flatpickr({
            dateFormat: "d/m/Y",
        });

    }
});
const formatNumber = (value) => {
    return value.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

$(document).on('input', '.salary', function (e) {
    this.value = formatNumber(this.value.replace(/[^\d]/g, ''));
});

const removeCommas = (value) => {
    return value.replace(/,/g, '');
}

$('#form_edit_profile').on('submit', function () {
    $('.salary').each(function () {
        $(this).val(removeCommas($(this).val()))
    })
});

const image = document.getElementById('img_preview');
let cropper;
$(document).on('change', '#input_image', (e) => {
    if (e.target.files.length) {
        if (cropper) {
            cropper.destroy(); // Destroy the previous Cropper instance
        }
        const src = URL.createObjectURL(e.target.files[0]);
        image.src = src;
        cropper = new Cropper(image, {
            aspectRatio: 4 / 6,
            width: 250,
            height: 300,
            modal: false,
            background: false,
        })
    }
});
$(document).on('click', '#save_image', () => {
    if (cropper) {
        const croppedCanvas = cropper.getCroppedCanvas();
        let croppedImageDataURL = croppedCanvas.toDataURL("image/jpeg");
        const csrfToken = document.querySelector('meta[name="csrf-token"]').content;
        $.ajax({
            url: ajaxProfileImageUpdateRoute,
            method: "patch",
            headers: {
                'X-CSRF-TOKEN': csrfToken
            },
            data: {
                image_base_64: croppedImageDataURL,
            },
            success: function (response) {
                showToast("Cập nhật thành công!", null, 'success')
                $('#modal_upload_avatar').modal('hide')
                $('.image-input-empty').css('background-image', 'url("' + croppedImageDataURL + '")')
                $('#avatar_preview').attr('src', croppedImageDataURL)
            },
            error: function (xhr, status, error) {
                showToast("Cập nhật thất bại!", null, 'error')
            }

        })
    }
});

$(document).on('change', '.single-select-checkbox', function () {
    $('.single-select-checkbox').not(this).prop('checked', false);
});
