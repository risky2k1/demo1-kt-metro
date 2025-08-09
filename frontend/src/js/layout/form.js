$("#kt_daterangepicker_1").daterangepicker({
    locale: {
        format: 'DD/MM/YYYY',
    }
});
$(".time-picker").flatpickr({
    enableTime: true,
    noCalendar: true,
    dateFormat: "H:i",
    onReady: function(dateObj, dateStr, instance) {
        var $cal = $(instance.calendarContainer);
        if ($cal.find('.flatpickr-clear').length < 1) {
            $cal.append('<div class="flatpickr-clear" style="text-align:center; padding:5px; cursor:pointer; color:red;">Clear</div>');
            $cal.find('.flatpickr-clear').on('click', function() {
                instance.clear();
                instance.close();
            });
        }
    }
});

$(".date-picker").flatpickr({
    enableTime: false,
    dateFormat: "d/m/Y",
});
