"use strict";

const KTPayroll = function () {

    // Public methods
    return {
        init: function () {
            const createYearPickers = function () {
                const collectionDate = document.getElementById("year_picker");
                new tempusDominus.TempusDominus(collectionDate, {
                    useCurrent: true,
                    defaultDate: moment().format('MM/YYYY'),
                    display: {
                        viewMode: "calendar",
                        components: {
                            decades: false,
                            year: true,
                            month: true,
                            date: false,
                            hours: false,
                            minutes: false,
                            seconds: false
                        },
                    },
                    localization: {
                        locale: "vi",
                        startOfTheWeek: 1,
                        dateFormats: {
                            L: "MM/yyyy",
                        },
                        format: "L",
                    },
                });
            }

            $('#year_picker').on('change.td', function (event) {
                // Get the selected date using moment.js
                let selectedDate = moment(event.date).format('YYYY-MM-DD');

                // Get the current URL without any query parameters
                let currentUrl = window.location.href.split('?')[0];

                // Redirect to the same page with the selected date as a query parameter
                window.location.href = currentUrl + '?date=' + selectedDate;
            });

            createYearPickers();

            const table = $('#kt_datatable_fixed_columns');
            table.DataTable({
                scrollX: true,
                scrollCollapse: true,
                pageLength: 25,
                paging: true,
                searching: true,
                ordering: false,
                fixedColumns: {
                    leftColumns: 3 // Fix the first 3 columns
                }
            });
            const tableWrapper = $('#kt_datatable_fixed_columns_wrapper .dt-scroll-body');
            let isDragging = false;
            let startX, scrollLeft;

            tableWrapper.on('mousedown', function (e) {
                isDragging = true;
                startX = e.pageX - tableWrapper.offset().left;
                scrollLeft = tableWrapper.scrollLeft();
                tableWrapper.addClass('dragging'); // Add class for custom styling if needed
            });

            tableWrapper.on('mousemove', function (e) {
                if (!isDragging) return;
                e.preventDefault();
                var x = e.pageX - tableWrapper.offset().left;
                var walk = (x - startX) * 2; // Multiply by 2 for faster scrolling
                tableWrapper.scrollLeft(scrollLeft - walk);
            });

            $(document).on('mouseup', function () {
                isDragging = false;
                tableWrapper.removeClass('dragging');
            });

            $("#kt_datatable_fixed_columns #table-body .editable").on("click", function () {
                let column = $(this).data("column");
                let value = $(this).data("value");
                let id = $(this).data("id");
                let detailRoute = $(this).data("detail");
                let updateRoute = $(this).data("update-route");

                $.ajax({
                    url: detailRoute,
                    method: 'GET',
                    success: function (response) {
                        $("#editable_value").val(value);
                        $("#editable_value").attr("name", column);
                        $("#edit_monthly_report_form").attr("action", updateRoute);

                        $("#note").val(response.notes && response.notes[column] ? response.notes[column] : "");

                        let fileUrl = response.attachments && response.attachments[column] ? response.attachments[column] : null;

                        if (fileUrl) {
                            let downloadUrl = "/storage/" + fileUrl;
                            $('#download_button').removeClass('d-none').attr('href', downloadUrl);
                        } else {
                            $('#download_button').addClass('d-none');
                        }

                        $("#edit_monthly_report").modal("show");
                    },
                    error: function (xhr, textStatus, errorThrown) {
                    }
                });
            });

            $("#edit_monthly_report_form").on("submit", function (e) {
                e.preventDefault();

                let formData = new FormData(this);
                let updateRoute = $(this).attr("action");
                const saveBtn = $('#save_btn');

                saveBtn.find('.spinner-border').removeClass('d-none');
                saveBtn.addClass('disabled');

                $.ajax({
                    url: updateRoute,
                    method: 'POST',
                    data: formData,
                    processData: false,
                    contentType: false,
                    success: function (response) {
                        $('#edit_monthly_report').modal('hide');
                        saveBtn.find('.spinner-border').addClass('d-none');
                        saveBtn.removeClass('disabled');
                    },
                    error: function (xhr, textStatus, errorThrown) {
                        saveBtn.find('.spinner-border').addClass('d-none');
                        saveBtn.removeClass('disabled');
                    }
                });
            });

            let exportButtons = () => {
                let monthYear = $('#year_picker').val();
                if (!monthYear) {
                    monthYear = moment().format('MM/YYYY');
                }
                let [month, year] = monthYear.split('/');

                const documentTitle = `Bảng lương ${month}-${year}`;
                const buttons = new $.fn.dataTable.Buttons(table, {
                    buttons: [
                        {
                            extend: 'excelHtml5',
                            title: documentTitle
                        },
                    ]
                }).container().appendTo($('#kt_datatable_example_buttons'));

                // Hook dropdown menu click event to datatable export buttons
                const exportButtons = document.querySelectorAll('#kt_datatable_example_export_menu [data-kt-export]');
                exportButtons.forEach(exportButton => {
                    exportButton.addEventListener('click', e => {
                        e.preventDefault();

                        const exportValue = e.target.getAttribute('data-kt-export');
                        const target = document.querySelector('.dt-buttons .buttons-' + exportValue);

                        // Trigger click event on hidden datatable export buttons
                        target.click();
                    });
                });
            }
            exportButtons();
        }
    };
}();

// On document ready
KTUtil.onDOMContentLoaded(function () {
    KTPayroll.init();
});


