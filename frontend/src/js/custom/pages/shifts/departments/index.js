"use strict";

// Class definition
const KTAppCalendar = function () {
    // Shared variables
    // Calendar variables
    let calendar;
    let data = {
        id: '',
        departmentId: '',
        shiftId: '',
        startDate: '',
        endDate: '',
    };

    // Add event variables
    let departmentId;
    let shiftId;
    let startDatepicker;
    let startFlatpickr;
    let endDatepicker;
    let endFlatpickr;
    let modal;
    let modalTitle;
    let form;
    let addButton;
    let submitButton;
    let cancelButton;
    let closeButton;

    // View event variables
    let viewEventName;
    let viewEventDescription;
    let viewEventLocation;
    let viewStartDate;
    let viewEndDate;
    let viewModal;

    // Private functions
    const initCalendarApp = function () {
        const calendarEl = document.getElementById('kt_calendar_app');
        const todayDate = moment().startOf('day');
        const TODAY = todayDate.format('YYYY-MM-DD');

        // Init calendar --- more info: https://fullcalendar.io/docs/initialize-globals
        calendar = new FullCalendar.Calendar(calendarEl, {
            locale: 'vi', // Set local --- more info: https://fullcalendar.io/docs/locale
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
            },
            initialDate: TODAY,
            navLinks: true, // can click day/week names to navigate views
            selectable: true,
            selectMirror: true,

            // Select dates action --- more info: https://fullcalendar.io/docs/select-callback
            select: function (arg) {
                formatArgs(arg);
                handleNewEvent();
            },

            // Click event --- more info: https://fullcalendar.io/docs/eventClick
            eventClick: function (arg) {
                formatArgs({
                    id: arg.event.id,
                    title: arg.event.title,
                    description: arg.event.extendedProps.description,
                    location: arg.event.extendedProps.location,
                    startStr: arg.event.startStr,
                    endStr: arg.event.endStr,
                    allDay: arg.event.allDay
                });

                handleViewEvent();
            },

            editable: true,
            dayMaxEvents: true, // allow "more" link when too many events
            events: function (fetchInfo, successCallback, failureCallback) {
                $.ajax({
                    url: ajaxShiftsDepartmentsRoute,
                    type: 'GET',
                    dataType: 'json',
                    data: {
                        start: fetchInfo.startStr,
                        end: fetchInfo.endStr
                    },
                    success: function (data) {
                        // You can modify the events data here if needed
                        successCallback(data.data); // Pass the events to FullCalendar
                    },
                    error: function () {
                        failureCallback(); // Handle error case
                    }
                });
            },

            // Handle changing calendar views --- more info: https://fullcalendar.io/docs/datesSet
            datesSet: function () {
                // do some stuff
            }
        });

        calendar.render();
    };

    // Initialize datepickers --- more info: https://flatpickr.js.org/
    const initDatepickers = () => {
        startFlatpickr = flatpickr(startDatepicker, {
            enableTime: false,
            dateFormat: "Y-m-d",
        });

        endFlatpickr = flatpickr(endDatepicker, {
            enableTime: false,
            dateFormat: "Y-m-d",
        });
    }

    // Handle add button
    const handleAddButton = () => {
        addButton.addEventListener('click', e => {
            // Reset form data
            data = {
                id: '',
                departmentId: '',
                shiftId: '',
                startDate: new Date(),
                endDate: new Date(),
            };
            handleNewEvent();
        });
    }

    // Handle add new event
    const handleNewEvent = () => {
        // Update modal title
        modalTitle.innerText = "Thêm ca làm việc";

        modal.show();

        populateForm(data);

        // Handle submit form
        submitButton.addEventListener('click', function (e) {
            // Prevent default button action
            e.preventDefault();

            submitButton.setAttribute('data-kt-indicator', 'on');

            // Disable submit button whilst loading
            submitButton.disabled = true;

            const startDate = moment(startFlatpickr.selectedDates[0]).format('YYYY-MM-DD');
            const endDate = moment(endFlatpickr.selectedDates[0]).format('YYYY-MM-DD');
            $.ajax({
                url: ajaxShiftsDepartmentsCreateRoute,
                method: 'POST',
                data: {
                    id: uid(),
                    department_id: departmentId.value,
                    shift_id: shiftId.value,
                    start: startDate,
                    end: endDate,
                },
                success: function (response) {
                    calendar.refetchEvents();
                },
                error: function (xhr) {
                    let errorMessage = "Lỗi khi lưu sự kiện!";
                    if (xhr.status === 422) {
                        let errors = xhr.responseJSON.errors;
                        errorMessage = Object.values(errors).flat().join("\n");
                    }
                    Swal.fire({
                        text: errorMessage,
                        icon: "error",
                        buttonsStyling: false,
                        confirmButtonText: "Đồng ý!",
                        customClass: {
                            confirmButton: "btn btn-primary",
                        }
                    });
                },
                complete: function () {
                    modal.hide();
                    submitButton.disabled = false;
                    submitButton.removeAttribute('data-kt-indicator');
                    form.reset();
                }
            });

        });
    }

    // Handle view event
    const handleViewEvent = () => {
        viewModal.show();

        let startDateMod;
        let endDateMod;

        startDateMod = moment(data.startDate).format('Do MMM, YYYY - HH:mm');
        endDateMod = moment(data.endDate).format('Do MMM, YYYY - HH:mm');

        // Populate view data
        viewEventName.innerText = data.eventName;
        viewEventDescription.innerText = data.eventDescription ? data.eventDescription : '--';
        viewEventLocation.innerText = data.eventLocation ? data.eventLocation : '--';
        viewStartDate.innerText = startDateMod;
        viewEndDate.innerText = endDateMod;
    }

    // Handle cancel button
    const handleCancelButton = () => {
        // Edit event modal cancel button
        cancelButton.addEventListener('click', function (e) {
            e.preventDefault();

            Swal.fire({
                text: "Bạn có chắc chắn muốn hủy không??",
                icon: "warning",
                showCancelButton: true,
                buttonsStyling: false,
                confirmButtonText: "Đồng ý!",
                cancelButtonText: "Không",
                customClass: {
                    confirmButton: "btn btn-primary",
                    cancelButton: "btn btn-active-light"
                }
            }).then(function (result) {
                if (result.value) {
                    form.reset(); // Reset form
                    modal.hide(); // Hide modal
                } else if (result.dismiss === 'cancel') {
                    Swal.fire({
                        text: "Biểu mẫu của bạn chưa bị hủy!.",
                        icon: "error",
                        buttonsStyling: false,
                        confirmButtonText: "Đồng ý!",
                        customClass: {
                            confirmButton: "btn btn-primary",
                        }
                    });
                }
            });
        });
    }

    // Handle close button
    const handleCloseButton = () => {
        // Edit event modal close button
        closeButton.addEventListener('click', function (e) {
            e.preventDefault();

            Swal.fire({
                text: "Bạn có chắc chắn muốn hủy không?",
                icon: "warning",
                showCancelButton: true,
                buttonsStyling: false,
                confirmButtonText: "Đồng ý!",
                cancelButtonText: "Không",
                customClass: {
                    confirmButton: "btn btn-primary",
                    cancelButton: "btn btn-active-light"
                }
            }).then(function (result) {
                if (result.value) {
                    form.reset(); // Reset form
                    modal.hide(); // Hide modal
                } else if (result.dismiss === 'cancel') {
                    Swal.fire({
                        text: "Biểu mẫu của bạn chưa bị hủy!",
                        icon: "error",
                        buttonsStyling: false,
                        confirmButtonText: "Đồng ý!",
                        customClass: {
                            confirmButton: "btn btn-primary",
                        }
                    });
                }
            });
        });
    }

    // Populate form
    const populateForm = () => {
        departmentId.value = data.departmentId ?? '';
        shiftId.value = data.shiftId ?? '';
        startFlatpickr.setDate(data.startDate, true, 'Y-m-d');

        // Handle null end dates
        const endDate = data.endDate ? data.endDate : moment(data.startDate).format();
        endFlatpickr.setDate(endDate, true, 'Y-m-d');
    }

    // Format FullCalendar reponses
    const formatArgs = (res) => {
        data.id = res.id;
        data.eventName = res.title;
        data.eventDescription = res.description;
        data.eventLocation = res.location;
        data.startDate = res.startStr;
        data.endDate = res.endStr;
        data.allDay = res.allDay;
    }

    // Generate unique IDs for events
    const uid = () => {
        return Date.now().toString() + Math.floor(Math.random() * 1000).toString();
    }

    return {
        // Public Functions
        init: function () {
            // Define variables
            // Add event modal
            const element = document.getElementById('kt_modal_add_event');
            form = element.querySelector('#kt_modal_add_event_form');
            departmentId = form.querySelector('[name="calendar_department_id"]');
            shiftId = form.querySelector('[name="calendar_work_shift_id"]');
            startDatepicker = form.querySelector('#kt_calendar_datepicker_start_date');
            endDatepicker = form.querySelector('#kt_calendar_datepicker_end_date');
            addButton = document.querySelector('[data-kt-calendar="add"]');
            submitButton = form.querySelector('#kt_modal_add_event_submit');
            cancelButton = form.querySelector('#kt_modal_add_event_cancel');
            closeButton = element.querySelector('#kt_modal_add_event_close');
            modalTitle = form.querySelector('[data-kt-calendar="title"]');
            modal = new bootstrap.Modal(element);

            // View event modal
            const viewElement = document.getElementById('kt_modal_view_event');
            viewModal = new bootstrap.Modal(viewElement);
            viewEventName = viewElement.querySelector('[data-kt-calendar="event_name"]');
            viewEventDescription = viewElement.querySelector('[data-kt-calendar="event_description"]');
            viewEventLocation = viewElement.querySelector('[data-kt-calendar="event_location"]');
            viewStartDate = viewElement.querySelector('[data-kt-calendar="event_start_date"]');
            viewEndDate = viewElement.querySelector('[data-kt-calendar="event_end_date"]');

            initCalendarApp();
            initDatepickers();
            handleAddButton();
            handleCancelButton();
            handleCloseButton();
        }
    };
}();

// On document ready
KTUtil.onDOMContentLoaded(function () {
    KTAppCalendar.init();
});
