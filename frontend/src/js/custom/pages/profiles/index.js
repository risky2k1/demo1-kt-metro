"use strict";

// Class definition
const KTProfilesListing = function () {

    // Handle datatable footer spacings
    const handleDatatableFooter = () => {
        const footerElement = document.querySelector('#kt_profiles_listing_wrapper > .row');
        const spacingClasses = ['px-9', 'pt-3', 'pb-5'];
        footerElement.classList.add(...spacingClasses);
    };
    let table;
    let datatable;

    // Private functions
    const initDatatable = function () {
        // Init datatable --- more info on datatables: https://datatables.net/manual/
        datatable = $(table).DataTable({
            "info": true,
            'order': [],
            "processing": true,
            "serverSide": true,
            scrollX: true,
            "ajax": {
                "url": ajaxUrl.list, // Replace with the URL for your AJAX request
                "type": "GET"
            },
            columns: [
                {
                    data: 'avatar', // Use avatar URL
                    name: 'avatar',
                    render: function (data, type, full, meta) {
                        console.log(full)
                        return `<img src="${data}" class="p-1 " width="120px" height="170px" alt="...">`;
                    }
                },
                {data: 'name', name: 'name'},
                {data: 'phone', name: 'phone'},
                {data: 'gender', name: 'gender'},
                {data: 'dob', name: 'dob'},
                {data: 'role', name: 'role'},
                {data: 'job_position', name: 'job_position'},
                {data: 'job_position', name: 'position'},
                {data: 'work_start_date', name: 'work_start_date'},
                {data: 'state', name: 'state'},
                {data: 'personnel_description', name: 'personnel_description'},
            ],
        });

        datatable.on('draw', function () {
            handleDatatableFooter();
        });
    };

    // Search Datatable --- official docs reference: https://datatables.net/reference/api/search()
    const handleSearchDatatable = () => {
        const filterSearch = document.querySelector('[data-kt-profiles-listing-filter="search"]');
        filterSearch.addEventListener('keyup', function (e) {
            datatable.search(e.target.value).draw();
        });
    };


    // Public methods
    return {
        init: function () {
            table = document.querySelector('#kt_profiles_listing');

            if (!table) {
                return;
            }

            initDatatable();
            handleSearchDatatable();
            handleDatatableFooter();
        }
    };
}();

// On document ready
KTUtil.onDOMContentLoaded(function () {
    KTProfilesListing.init();
});
