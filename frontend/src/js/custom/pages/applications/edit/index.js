csrfToken = document.querySelector('meta[name="csrf-token"]').content;
const id = "#drop_zone_attached_files";
const dropzone = document.querySelector(id);
const attachedFiles = getAttachedFiles || [];
// set the preview element template
let previewNode = dropzone.querySelector(".dropzone-item");
previewNode.id = "";
let previewTemplate = previewNode.parentNode.innerHTML;
previewNode.parentNode.removeChild(previewNode);

let myDropzone = new Dropzone(id, {
    url: applicationAttachedFilesUploadRoute,
    parallelUploads: 20,
    method: 'POST',
    uploadMultiple: true,
    maxFilesize: 5,
    paramName: 'attached_files',
    previewTemplate: previewTemplate,
    previewsContainer: id + " .dropzone-items",
    clickable: id + " .dropzone-select",
    maxFiles: 5,
    acceptedFiles: "application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel," +
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/pdf," +
        "application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,image/jpeg,image/png,image/gif",
    headers: {
        'X-CSRF-TOKEN': csrfToken,
    },
    success: function (file, response) {
        var uploadedFilesInfo = [];

        $.each(response, function (index, value) {
            uploadedFilesInfo.push({
                'file_path': value.attached_files,
                'original_file_name': value.original_file_name
            });
        })
        $('#inputFileList').val(JSON.stringify(uploadedFilesInfo));
    },
});

myDropzone.on("addedfile", function (file) {
    // Hookup the start button
    const dropzoneItems = dropzone.querySelectorAll('.dropzone-item');
    dropzoneItems.forEach(dropzoneItem => {
        dropzoneItem.style.display = '';
    });
});

// Update the total progress bar
myDropzone.on("totaluploadprogress", function (progress) {
    const progressBars = dropzone.querySelectorAll('.progress-bar');
    progressBars.forEach(progressBar => {
        progressBar.style.width = progress + "%";
    });
});

myDropzone.on("sending", function (file) {
    // Show the total progress bar when upload starts
    const progressBars = dropzone.querySelectorAll('.progress-bar');
    progressBars.forEach(progressBar => {
        progressBar.style.opacity = "1";
    });
});

// Hide the total progress bar when nothing"s uploading anymore
myDropzone.on("complete", function (progress) {
    const progressBars = dropzone.querySelectorAll('.dz-complete');

    setTimeout(function () {
        progressBars.forEach(progressBar => {
            progressBar.querySelector('.progress-bar').style.opacity = "0";
            progressBar.querySelector('.progress').style.opacity = "0";
        });
    }, 300);
});
flatpickr.localize({
    weekdays: {
        shorthand: ["CN", "T2", "T3", "T4", "T5", "T6", "T7"],
        longhand: ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"],
    },
    months: {
        shorthand: ["Th1", "Th2", "Th3", "Th4", "Th5", "Th6", "Th7", "Th8", "Th9", "Th10", "Th11", "Th12"],
        longhand: [
            "Tháng 1",
            "Tháng 2",
            "Tháng 3",
            "Tháng 4",
            "Tháng 5",
            "Tháng 6",
            "Tháng 7",
            "Tháng 8",
            "Tháng 9",
            "Tháng 10",
            "Tháng 11",
            "Tháng 12",
        ],
    },
    firstDayOfWeek: 1,
    ordinal: function () {
        return "";
    },
    rangeSeparator: " đến ",
    weekAbbreviation: "Tuần",
    scrollTitle: "Cuộn để tăng",
    toggleTitle: "Nhấn để chuyển đổi",
    yearAriaLabel: "Năm",
});

// Khởi tạo flatpickr với các tùy chọn
document.addEventListener('DOMContentLoaded', function () {
    const datePickers = ["#kt_td_picker_linked_1_input", "#kt_td_picker_linked_2_input"];

    datePickers.forEach(function (selector) {
        const originalDate = $(selector).val(); // Giá trị ngày gốc (ví dụ: 2024-03-07)
        const formattedDate = moment(originalDate, 'YYYY-MM-DD').format('DD/MM/YYYY'); // Chuyển đổi sang định dạng d/m/Y (ví dụ: 07/03/2024)
        $(selector).flatpickr({
            enableTime: false,
            dateFormat: "d/m/Y", // Định dạng chỉ có giờ, bỏ qua phút
            defaultDate: formattedDate
        });
    });
});

const $reason = $('#reason');

$reason.change(function () {
    if ($(this).val() === '') {
        $('#reason_other').show();
        $('#reason_text').prop('required', true);
    } else {
        $('#reason_other').hide();
        $('#reason_text').prop('required', false);
    }
});

// Trigger the change event initially to check the initial state
$reason.trigger('change');
