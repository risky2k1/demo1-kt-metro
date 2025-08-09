function getAddress(id, depth, div, countryCode) {
    $.ajax({
        url: '/ajax/address',
        method: "GET",
        data: {
            id: id,
            depth: depth,
            countryCode: countryCode,
        },
        success: function (response) {
            const header = '<option></option>';
            const options = JSON.parse(response).map(function (item) {
                return '<option value="' + item.id + '">' + item.name + '</option>';
            });
            $(div).html(header + options);
        }
    })
}

$(document).on('change', 'select.address-select', function () {
    const id = $(this).val()

    const dataTo = $(this).data('to');
    const depth = $(this).data('depth');
    const countryCode = $(this).data('country-code') ? $(this).data('country-code') : 'vn'

    getAddress(id, depth, 'select[name="' + dataTo + '"]', countryCode)
})
