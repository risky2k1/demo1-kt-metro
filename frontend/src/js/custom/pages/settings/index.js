$(document).ready(function () {
    var ipAddress = document.querySelector(".ip-address, .levels, .relationship, .types_contract");

    var tagify = new Tagify(ipAddress);
    $('.repeater-table').repeater({
        initEmpty: false,

        show: function () {
            $(this).slideDown();
        },

        hide: function (deleteElement) {
            $(this).slideUp(deleteElement);
        }
    });

    function toggleIpInput() {
        if ($('#is_all_ip').is(':checked')) {
            tagify.setDisabled(true);  // Disable Tagify input
        } else {
            tagify.setDisabled(false);
        }
    }

    // Initial check
    toggleIpInput();

    // Add change event listener to the checkbox
    $('#is_all_ip').change(function () {
        toggleIpInput();
    });

    tagify.on('add', function (e) {
        updateInputValue();
    });

    function updateInputValue() {
        const filteredValues = tagify.value.map(item => ({value: item.value}));
        ipAddress.value = JSON.stringify(filteredValues);
    }
});
