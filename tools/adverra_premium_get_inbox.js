// Adverra Premium Get Inbox Tool - Server-side Pagination with DataTables
// This script initializes DataTables with server-side processing for the inbox table.

$(document).ready(function() {
    const $inboxTable = $('#data-table-inbox');
    const $allDataDiv = $('.all_data');
    const $loadingSpinner = $('#loading-spinner2');
    const $loadingText = $('#loading-text');

    // DataTables initialization
    let tableInitialized = false;

    function initInboxDataTable() {
        if (tableInitialized) return;

        $inboxTable.DataTable({
            serverSide: true,
            processing: true,
            ajax: function(data, callback, settings) {
                // DataTables sends start and length; convert to page and limit
                const page = Math.floor(data.start / data.length) + 1;
                const limit = data.length;

                // Show loading indicator
                $loadingSpinner.removeClass('hidden');
                $loadingText.text('กำลังโหลดข้อมูล...');

                $.ajax({
                    url: '/api_new/get_inbox.php',
                    type: 'GET',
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
                        console.error('Error fetching inbox:', error);
                        callback({
                            recordsTotal: 0,
                            recordsFiltered: 0,
                            data: []
                        });
                    }
                });
            },
            columns: [
                { data: 'account_id' },
                { data: 'account_name' },
                { data: 'gender' },
                { 
                    data: 'page_response_time',
                    render: function(data) {
                        return data ? new Date(data).toLocaleString('th-TH') : '';
                    }
                },
                { 
                    data: 'latest_message_time',
                    render: function(data) {
                        return data ? new Date(data).toLocaleString('th-TH') : '';
                    }
                },
                { 
                    data: 'page_read_time',
                    render: function(data) {
                        return data ? new Date(data).toLocaleString('th-TH') : '';
                    }
                },
                { data: 'last_sender' },
                { 
                    data: 'starred',
                    render: function(data) {
                        return data ? '⭐' : '';
                    }
                },
                { data: 'folder' },
                { data: 'unreply_reason' },
                { data: 'unread_count' },
                { data: 'latest_message' },
                { 
                    data: 'tags',
                    render: function(data) {
                        return Array.isArray(data) ? data.join(', ') : data || '';
                    }
                }
            ],
            language: {
                url: '//cdn.datatables.net/plug-ins/1.13.6/i18n/th.json'
            },
            pageLength: 100,
            lengthMenu: [ [10, 25, 50, 100, -1], [10, 25, 50, 100, 'ทั้งหมด'] ]
        });

        tableInitialized = true;
    }

    // When fetch-inbox button is clicked, show the table container and initialize DataTables
    $('#fetch-inbox').on('click', function() {
        $allDataDiv.show();
        initInboxDataTable();
    });

    // If the table is already visible on page load (e.g., after refresh), initialize directly
    if ($allDataDiv.is(':visible')) {
        initInboxDataTable();
    }
});
