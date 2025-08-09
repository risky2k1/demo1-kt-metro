"use strict";

const KTAttendances = function () {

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
            const datatable = table.DataTable({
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

            $(document).on('click', '.open-attendance-modal', function () {
                // Get the data-id value from the clicked element
                const id = $(this).data('id');

                // Clear the modal content and show a loading message
                $('#attendanceModal .modal-body').html('Loading...');

                // Make an AJAX POST request to fetch data from the server
                $.ajax({
                    url: ajaxAttendancesDetailRoute, // Change to your route
                    method: 'GET',
                    data: {id: id},
                    success: function (response) {
                        // Update the modal body with the response data
                        $('#attendanceModal .modal-body').html(response?.html);
                    },
                    error: function () {
                        $('#attendanceModal .modal-body').html('Error loading data.');
                    }
                });
            });

            let exportButtons = () => {
                let monthYear = $('#year_picker').val();
                if (!monthYear) {
                    monthYear = moment().format('MM/YYYY');
                }
                let [month, year] = monthYear.split('/');

                const documentTitle = `Thống kê chấm công ${month}-${year}`;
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
    KTAttendances.init();
});


