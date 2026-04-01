// Adverra Premium Get Feed Tool - Server-side Pagination with DataTables
// This script initializes DataTables with server-side processing for the feed table.

$(document).ready(function() {
    const $feedTable = $('#data-table-feed');
    const $allDataDiv = $('.all_data');
    const $loadingSpinner = $('#loading-spinner2');
    const $loadingText = $('#loading-text');

    // DataTables initialization
    let tableInitialized = false;

    function initFeedDataTable() {
        if (tableInitialized) return;

        $feedTable.DataTable({
            serverSide: true,
            processing: true,
            ajax: function(data, callback, settings) {
                const page = Math.floor(data.start / data.length) + 1;
                const limit = data.length;

                $loadingSpinner.removeClass('hidden');
                $loadingText.text('กำลังโหลดข้อมูล...');

                $.ajax({
                    url: '/api_new/get_feed.php',
                    type: 'POST',
                    data: {
                        page: page,
                        limit: limit
                    },
                    dataType: 'json',
                    success: function(response) {
                        $loadingSpinner.addClass('hidden');
                        if (response.success) {
                            callback({
                                recordsTotal: response.total,
                                recordsFiltered: response.total,
                                data: response.data
                            });
                        } else {
                            callback({
                                recordsTotal: 0,
                                recordsFiltered: 0,
                                data: []
                            });
                        }
                    },
                    error: function(xhr, status, error) {
                        $loadingSpinner.addClass('hidden');
                        console.error('Error fetching feed:', error);
                        callback({
                            recordsTotal: 0,
                            recordsFiltered: 0,
                            data: []
                        });
                    }
                });
            },
            columns: [
                { data: 'post_id' },
                { data: 'account_id' },
                { data: 'account_name' },
                { data: 'gender' },
                { 
                    data: 'post_time',
                    render: function(data) {
                        return data ? new Date(data).toLocaleString('th-TH') : '';
                    }
                },
                { data: 'like_count' },
                { data: 'comment_count' },
                { data: 'share_count' },
                { data: 'post_content' }
            ],
            language: {
                url: '//cdn.datatables.net/plug-ins/1.13.6/i18n/th.json'
            },
            pageLength: 100,
            lengthMenu: [ [10, 25, 50, 100, -1], [10, 25, 50, 100, 'ทั้งหมด'] ]
        });

        tableInitialized = true;
    }

    // Assuming there's a button with id="fetch-feed" in the feed HTML page
    $('#fetch-feed').on('click', function() {
        $allDataDiv.show();
        initFeedDataTable();
    });

    if ($allDataDiv.is(':visible')) {
        initFeedDataTable();
    }
});
