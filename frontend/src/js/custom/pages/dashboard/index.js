"use strict";

// Class definition
const KTDashboardCalender = function () {

    let calendar;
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
            },

            editable: false,
            dayMaxEvents: true, // allow "more" link when too many events
            events: function (fetchInfo, successCallback, failureCallback) {
                $.ajax({
                    url: ajaxDashboardCalenderRoute,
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

    const formatArgs = (res) => {
        data.id = res.id;
        data.eventName = res.title;
        data.eventDescription = res.description;
        data.eventLocation = res.location;
        data.startDate = res.startStr;
        data.endDate = res.endStr;
        data.allDay = res.allDay;
    }

    // Public methods
    return {
        init: function () {
            initCalendarApp();
        }
    };
}();

// On document ready
KTUtil.onDOMContentLoaded(function () {
    KTDashboardCalender.init();
});
