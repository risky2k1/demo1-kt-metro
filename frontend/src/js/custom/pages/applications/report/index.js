//Date Range Picker
const renderApplicationOverview = (start, end) => {
    $.ajax({
        url: applicationReportOverviewRoute,
        method: 'GET',
        data: {
            start: start,
            end: end,
            application_type: applicationType,
        },
        success: function (response) {
            $('#application_overview').html(response)
        },
        error: function (error) {
        }
    });
}

const createDateRangePickers = () => {
    if (typeof jQuery == 'undefined') {
        return;
    }

    if (typeof $.fn.daterangepicker === 'undefined') {
        return;
    }

    const elements = document.getElementsByClassName('date-range-picker');
    for (let i = 0; i < elements.length; i++) {
        const element = elements[i];

        let start = moment();
        let end = moment();

        if (element.getAttribute("data-kt-initialized") === "1") {
            return;
        }
        const display = element.querySelector('div');
        const attrOpens = element.hasAttribute('data-kt-daterangepicker-opens') ? element.getAttribute('data-kt-daterangepicker-opens') : 'left';
        const customLocale = {
            applyLabel: 'Áp dụng',
            cancelLabel: 'Hủy bỏ',
            customRangeLabel: 'Tuỳ chọn ngày',
            format: 'D/MM/YYYY',
            daysOfWeek: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
            monthNames: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'],
        };
        const changeDateRange = function (start, end) {
            let current = moment();

            if (display) {
                if (current.isSame(start, "day") && current.isSame(end, "day")) {
                    display.innerHTML = start.format('D/MM/YYYY');
                    if (element.classList.contains('overview')) {
                        renderApplicationOverview(start.format('D/MM/YYYY'))
                    }
                } else {
                    display.innerHTML = start.format('D/MM/YYYY') + ' - ' + end.format('D/MM/YYYY');
                    renderApplicationOverview(start.format('YYYY-MM-D'), end.format('YYYY-MM-D'))
                    if (element.classList.contains('overview')) {
                        renderApplicationOverview(start.format('YYYY-MM-D'), end.format('YYYY-MM-D'))
                    }
                }
            }
        }

        $(element).daterangepicker({
            startDate: start,
            endDate: end,
            opens: attrOpens,
            ranges: {
                '7 ngày gần đây': [moment().subtract(6, 'days'), moment()],
                'Tháng này': [moment().startOf('month'), moment().endOf('month')],
                'Tháng trước': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
            },
            locale: customLocale,
        }, changeDateRange);
        changeDateRange(start, end);
    }
}


createDateRangePickers()

$('.btn-active-primary.year').on('click', function () {
    $('.btn-active-primary.month').removeClass('active');
    $(this).addClass('active');
    getLineChartData('year');
});

$('.btn-active-primary.month').on('click', function () {
    $('.btn-active-primary.year').removeClass('active');
    $(this).addClass('active');
    getLineChartData('month');
});

var chart = {
    self: null,
    rendered: false
};
const createYearPickers = function () {
    const collectionDate = document.getElementById("year_picker");
    new tempusDominus.TempusDominus(collectionDate, {
        useCurrent: false,
        defaultDate: moment().format('Y'),
        display: {
            viewMode: "calendar",
            components: {
                decades: true,
                year: true,
                month: false,
                date: false,
                hours: false,
                minutes: false,
                seconds: false
            },
        },
        localization: {
            locale: "vi",
            startOfTheWeek: 1,
            format: "yyyy"
        }
    });
}

var initChart = function (response) {

    var element = document.getElementById("application_line_chart");


    if (!element) {
        return;
    }

    var height = 500;
    var labelColor = KTUtil.getCssVariableValue('--bs-gray-500');
    var borderColor = KTUtil.getCssVariableValue('--bs-gray-200');
    var baseColor = KTUtil.getCssVariableValue('--bs-primary');
    var lightColor = KTUtil.getCssVariableValue('--bs-primary-light');

    var options = {
        series: [{
            name: 'Số đơn:',
            data: response.seriesData,
        }],
        chart: {
            fontFamily: 'inherit',
            type: 'area',
            height: height,
            toolbar: {
                show: false
            }
        },
        plotOptions: {},
        legend: {
            show: false
        },
        dataLabels: {
            enabled: false
        },
        fill: {
            type: 'solid',
            opacity: 1
        },
        stroke: {
            curve: 'smooth',
            show: true,
            width: 3,
            colors: [baseColor]
        },
        xaxis: {
            categories: response.categories,
            axisBorder: {
                show: false,
            },
            axisTicks: {
                show: false
            },
            labels: {
                style: {
                    colors: labelColor,
                    fontSize: '12px'
                }
            },
            crosshairs: {
                position: 'front',
                stroke: {
                    color: baseColor,
                    width: 1,
                    dashArray: 3
                }
            },
            tooltip: {
                enabled: true,
                formatter: undefined,
                offsetY: 0,
                style: {
                    fontSize: '12px'
                }
            }
        },
        yaxis: {
            tickAmount: 6,
            labels: {
                style: {
                    colors: labelColor,
                    fontSize: '12px'
                },
                formatter: function (value) {
                    return Math.round(value) + ' ĐƠN';
                }
            }
        },
        states: {
            normal: {
                filter: {
                    type: 'none',
                    value: 0
                }
            },
            hover: {
                filter: {
                    type: 'none',
                    value: 0
                }
            },
            active: {
                allowMultipleDataPointsSelection: false,
                filter: {
                    type: 'none',
                    value: 0
                }
            }
        },
        tooltip: {
            style: {
                fontSize: '12px'
            },
            y: {
                formatter: function (val) {
                    return val;
                }
            }
        },
        colors: [lightColor],
        grid: {
            borderColor: borderColor,
            strokeDashArray: 4,
            yaxis: {
                lines: {
                    show: true
                }
            }
        },
        markers: {
            strokeColor: baseColor,
            strokeWidth: 3
        }
    };
    if (chart.self) {
        chart.self.destroy();
    }
    chart.self = new ApexCharts(element, options);
    chart.self.render();
    chart.rendered = true;
}

const getLineChartData = (year) => {
    $.ajax({
        url: applicationReportLineChartRoute,
        method: 'GET',
        data: {
            year: year,
            application_type: applicationType,
        },
        success: function (response) {
            initChart(response);
        },
        error: function (error) {
        }
    });
}

$('#year_picker').on('change', function () {
    const year = $(this).val();
    getLineChartData(year);
})

createYearPickers()
getLineChartData(moment().year());

$('.btn-role').on('click', function () {
    $('.btn-role').removeClass('active');

    $(this).addClass('active');

    var timeUnit = $(this).data('time');
    getBarChartData(timeUnit);
});

let chartInstance;

const chartRoleApplication = (roleNames, counts) => {
    const chart = {
        self: null,
        rendered: false
    };
    const initChart = function (chart) {
        const element = document.getElementById("role_applications");
        const height = 500;
        const labelColor = KTUtil.getCssVariableValue('--bs-gray-900');
        const borderColor = KTUtil.getCssVariableValue('--bs-border-dashed-color');

        const options = {
            series: [{
                name: 'Số lượng',
                data: counts,
            }],
            chart: {
                fontFamily: 'inherit',
                type: 'bar',
                height: height,
                toolbar: {
                    show: false
                }
            },
            plotOptions: {
                bar: {
                    horizontal: false,
                    columnWidth: ['28%'],
                    borderRadius: 5,
                    dataLabels: {
                        position: "bottom", // top, center, bottom
                    },
                    startingShape: 'flat'
                },
            },
            legend: {
                show: false
            },
            dataLabels: {
                enabled: true,
                offsetY: -28,
                style: {
                    fontSize: '13px',
                    colors: [labelColor]
                },
                formatter: function (val) {
                    return val;
                }
            },
            stroke: {
                show: true,
                width: 2,
                colors: ['transparent']
            },
            xaxis: {
                categories: roleNames,
                axisBorder: {
                    show: false,
                },
                axisTicks: {
                    show: false
                },
                labels: {
                    style: {
                        colors: KTUtil.getCssVariableValue('--bs-gray-500'),
                        fontSize: '13px'
                    }
                },
                crosshairs: {
                    fill: {
                        gradient: {
                            opacityFrom: 0,
                            opacityTo: 0
                        }
                    }
                }
            },
            yaxis: {
                tickAmount: 6,
                labels: {
                    style: {
                        colors: KTUtil.getCssVariableValue('--bs-gray-500'),
                        fontSize: '13px'
                    },
                    formatter: function (val) {
                        return Math.round(val) + " ĐƠN";
                    }
                }
            },
            fill: {
                opacity: 1
            },
            states: {
                normal: {
                    filter: {
                        type: 'none',
                        value: 0
                    }
                },
                hover: {
                    filter: {
                        type: 'none',
                        value: 0
                    }
                },
                active: {
                    allowMultipleDataPointsSelection: false,
                    filter: {
                        type: 'none',
                        value: 0
                    }
                }
            },
            tooltip: {
                style: {
                    fontSize: '12px'
                },
                y: {
                    formatter: function (val) {
                        return +val
                    }
                }
            },
            colors: [KTUtil.getCssVariableValue('--bs-primary'), KTUtil.getCssVariableValue('--bs-primary-light')],
            grid: {
                borderColor: borderColor,
                strokeDashArray: 4,
                yaxis: {
                    lines: {
                        show: true
                    }
                }
            }
        };

        chart.self = new ApexCharts(element, options);

        setTimeout(function () {
            chart.self.render();
            chart.rendered = true;
        }, 200);
    }
    initChart(chart);
    return chart.self;
}

const getBarChartData = (timeUnit) => {
    $.ajax({
        url: applicationReportBarChartRoute,
        method: "GET",
        data: {
            time_unit: timeUnit,
            application_type: applicationType,
        },
        success: function (response) {
            const roleNames = response.map(item => item.role_name);
            const counts = response.map(item => item.count);
            if (chartInstance) {
                chartInstance.destroy();
            }
            chartInstance = chartRoleApplication(roleNames, counts);
        }
    })
}
getBarChartData('month')
