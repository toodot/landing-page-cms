// Adverra Premium Get Comments Tool - Server-side Pagination with DataTables
// This script initializes DataTables with server-side processing for the comments table.

$(document).ready(function() {
    const $commentsTable = $('#data-table-comments');
    const $allDataDiv = $('.all_data');
    const $loadingSpinner = $('#loading-spinner2');
    const $loadingText = $('#loading-text');

    // DataTables initialization
    let tableInitialized = false;

    function initCommentsDataTable() {
        if (tableInitialized) return;

        $commentsTable.DataTable({
            serverSide: true,
            processing: true,
            ajax: function(data, callback, settings) {
                const page = Math.floor(data.start / data.length) + 1;
                const limit = data.length;

                $loadingSpinner.removeClass('hidden');
                $loadingText.text('กำลังโหลดข้อมูล...');

                $.ajax({
                    url: '/api_new/get_comments.php',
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
                        console.error('Error fetching comments:', error);
                        callback({
                            recordsTotal: 0,
                            recordsFiltered: 0,
                            data: []
                        });
                    }
                });
            },
            columns: [
                { data: 'comment_id' },
                { data: 'account_id' },
                { data: 'account_name' },
                { data: 'gender' },
                { 
                    data: 'comment_time',
                    render: function(data) {
                        return data ? new Date(data).toLocaleString('th-TH') : '';
                    }
                },
                { data: 'reply_count' },
                { data: 'reaction_count' },
                { data: 'comment_message' }
            ],
            language: {
                url: '//cdn.datatables.net/plug-ins/1.13.6/i18n/th.json'
            },
            pageLength: 100,
            lengthMenu: [ [10, 25, 50, 100, -1], [10, 25, 50, 100, 'ทั้งหมด'] ]
        });

        tableInitialized = true;
    }

    // When fetch-comments button is clicked, show the table container and initialize DataTables
    $('#fetch-comments').on('click', function() {
        $allDataDiv.show();
        initCommentsDataTable();
    });

    // If the table is already visible on page load, initialize directly
    if ($allDataDiv.is(':visible')) {
        initCommentsDataTable();
    }
});
