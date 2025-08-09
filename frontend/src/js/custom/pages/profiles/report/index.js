const token = $('meta[name="csrf-token"]').attr('content');
$.ajaxSetup({
    headers: {
        'X-CSRF-TOKEN': token,
    }
});

const $yearPicker = $('#year_picker')
const chartBarTotalProfile = () => {
    let chartInstance;
    const createYearPickers = function () {
        new tempusDominus.TempusDominus(document.getElementById("year_picker"), {
            useCurrent: true,
            defaultDate: moment().format('YYYY'),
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
                dateFormats: {
                    L: "yyyy",
                },
                format: "L",
            },
        });
    }
    const chartProfileActive = (dates, profilesCount, numberTickAmount) => {
        const chart = {
            self: null,
            rendered: false
        };
        const initChart = function (chart) {
            const element = document.getElementById("profile_active");
            const height = parseInt(KTUtil.css(element, 'height'));
            const labelColor = KTUtil.getCssVariableValue('--bs-gray-900');
            const borderColor = KTUtil.getCssVariableValue('--bs-border-dashed-color');
            const options = {
                series: [{
                    name: 'Hồ sơ',
                    data: profilesCount,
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
                        columnWidth: ['50%'],
                        borderRadius: 5,
                        dataLabels: {
                            position: "top", // top, center, bottom
                        },
                        startingShape: 'flat'
                    },
                },
                legend: {
                    show: false
                },
                dataLabels: {
                    enabled: true,
                    offsetY: -25,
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
                    categories: dates,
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
                    show: false,
                    tickAmount: numberTickAmount,
                    labels: {
                        style: {
                            colors: KTUtil.getCssVariableValue('--bs-gray-500'),
                            fontSize: '13px',
                        },
                        formatter: function (val) {
                            return Math.round(val) + " HS";
                        },
                    },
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

            // Set timeout để đảm bảo rằng phần tử cha đã có chiều rộng
            setTimeout(function () {
                chart.self.render();
                chart.rendered = true;
            }, 200);
        }
        initChart(chart);
        return chart.self;
    }
    const getProfileActive = (year) => {
        $.ajax({
            url: ajaxProfilesReportTotalRoute,
            method: "GET",
            data: {
                'year': year,
            },
            success: function (response) {
                if (chartInstance) {
                    chartInstance.destroy();
                }
                const profilesCount = response.profiles_count_of_date;

                // Assuming your chartProfileActive function is asynchronous and returns a promise
                chartInstance = chartProfileActive(response.dates, profilesCount, 6)
            },
            error: function (xhr, status, error) {
                console.error("AJAX request failed:", error);
            }

        })
    }

    $yearPicker.on('change', function () {
        const year = $(this).val();
        getProfileActive(year)
    })
    getProfileActive(moment().format('YYYY'))
    createYearPickers()
}
chartBarTotalProfile()

const createPieChart = (chartId, dataset, dataColor, labels) => {
    // Get the chart container
    const ctx = document.getElementById(chartId);

    // Function to get the computed color from a class
    function getComputedColor(className) {
        let tempElement = document.createElement('div');
        tempElement.style.display = 'none';
        // Split the class name string and add each class separately
        className.split(' ').forEach(singleClass => {
            tempElement.classList.add(singleClass);
        });

        document.body.appendChild(tempElement);
        let computedColor = window.getComputedStyle(tempElement).backgroundColor;
        document.body.removeChild(tempElement);
        return computedColor;
    }

    // Calculate total
    const total = dataset.reduce((acc, value) => acc + value, 0);
    // Calculate percentages
    const percentages = dataset.map(value => ((value / total) * 100).toFixed(1));
    // Calculate the rounding error
    const roundingError = 100 - percentages.reduce((acc, value) => acc + parseFloat(value), 0);
    percentages[percentages.length - 1] = (parseFloat(percentages[percentages.length - 1]) + roundingError).toFixed(1);
    // Chart data
    const data = {
        labels: labels,
        datasets: [
            {
                data: dataset,
                backgroundColor: dataColor.map(className => getComputedColor(className)),
                borderWidth: 1,
                hoverOffset: 4,
            }
        ]
    };
    // Chart config
    const config = {
        type: 'pie',
        data: data,
        options: {
            aspectRatio: 1,
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    fontSize: 12// Adjust legend position if needed
                },
                tooltip: {
                    enabled: true,
                },
                datalabels: {
                    anchor: 'end',
                    align: 'start',
                    formatter: (value, context) => {
                        const percentage = parseFloat(percentages[context.dataIndex]);
                        if (!isNaN(percentage) && percentage > 0) {
                            const formattedPercentage = percentage.toFixed(1).replace(/\.0$/, ''); // Remove trailing '.0'
                            return `${formattedPercentage}%`;
                        } else {
                            return null;
                        }
                    },
                    color: 'black',
                    fontWeight: 'bold',
                }
            },

        },
        plugins: [ChartDataLabels]
    };

    // Initialize ChartJS
    const myChart = new Chart(ctx, config);
}

chartsData.forEach(chart => {
    createPieChart(chart.id, chart.dataset, chart.colors, chart.labels);
});
