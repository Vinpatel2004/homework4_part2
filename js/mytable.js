/*
Full Name: Vin Sanjaykumar Patel
File: mytable.js
GUI Assignment: HW4 Part 2 - jQuery UI Slider and Tab Widgets
Email: vin_patel@student.uml.edu
Date: Nov 24, 2025
Copyright (c) 2025 by Vin. All rights reserved. May be freely copied or
excerpted for educational purposes with credit to the author.
Description: For Part 2: JavaScript file had same parts from Part 1 with using adding
jQuery UI sliders and tabs with jQuery Validation plugin for creating interactive
multiplication tables.

Citation:
1) https://www.w3schools.com/js/default.asp
2) https://jqueryvalidation.org/
3) chapter 3 from the instruction PDF: https://jesseheines.com/~heines/91.461/91.461-2015-16f/461-assn/jQueryUI1.8_Ch03_TabsWidget.pdf
4) chapter 6 from the instruction PDF: https://jesseheines.com/~heines/91.461/91.461-2015-16f/461-assn/jQueryUI1.8_Ch06_SliderWidget.pdf
5) the instruction PDF for HW4 assignment includes all various links and references for UI widgets and validation.
6) https://jqueryui.com/slider/
7) https://jqueryui.com/tabs/
*/

// Global limits for input values and cells
const MIN_LIMIT = -50;
const MAX_LIMIT = 50;
const MAX_CELLS = 20000;
let tabCounter = 1;

// Function to generate multiplication table HTML
function generateTableHTML(minColumn, maxColumn, minRow, maxRow) {
    let tableHTML = '<div class="table-container"><table><tr><th></th>';
    
    for (let i = minColumn; i <= maxColumn; i++) {
        tableHTML += `<th>${i}</th>`;
    }
    tableHTML += '</tr>';

    for (let j = minRow; j <= maxRow; j++) {
        tableHTML += `<tr><th>${j}</th>`;
        for (let i = minColumn; i <= maxColumn; i++) {
            tableHTML += `<td>${j * i}</td>`;
        }
        tableHTML += '</tr>';
    }

    tableHTML += '</table></div>';
    return tableHTML;
}

// Function to create two-way binding between slider and input
function createSliderBinding(inputId, sliderId, min, max) {
    const input = $(inputId);
    const slider = $(sliderId);
    
    slider.slider({
        min: min,
        max: max,
        value: parseInt(input.val()),
        slide: function(event, ui) {
            input.val(ui.value);
            $('#table_form').valid(); // validation
            updatePreviewTable();
        }
    });
    
    input.on('input change', function() {
        const val = parseInt($(this).val());
        if (!isNaN(val) && val >= min && val <= max) {
            slider.slider('value', val);
        }

        $('#table_form').valid(); // validation
        updatePreviewTable();
    });
}

// Live preview on the Input Form
function updatePreviewTable() {
    const minColumn = parseInt($('#minColumn').val());
    const maxColumn = parseInt($('#maxColumn').val());
    const minRow = parseInt($('#minRow').val());
    const maxRow = parseInt($('#maxRow').val());

    // If any value is missing or not a number, clear preview
    if (isNaN(minColumn) || isNaN(maxColumn) || isNaN(minRow) || isNaN(maxRow)) {
        $('#preview-table').empty();
        return;
    }

    // Basic sanity checks (same idea as your rules, but kept simple)
    if (minColumn > maxColumn || minRow > maxRow) {
        $('#preview-table').empty();
        return;
    }
    if (minColumn < MIN_LIMIT || maxColumn > MAX_LIMIT ||
        minRow < MIN_LIMIT || maxRow > MAX_LIMIT) {
        $('#preview-table').empty();
        return;
    }

    const colCount = maxColumn - minColumn + 1;
    const rowCount = maxRow - minRow + 1;
    if (colCount * rowCount > MAX_CELLS) {
        $('#preview-table').empty();
        return;
    }

    // Generate and show the table
    const tableHTML = generateTableHTML(minColumn, maxColumn, minRow, maxRow);
    $('#preview-table').html(tableHTML);
}


// Function to update tab checkboxes
function updateTabCheckboxes() {
    const checkboxContainer = $('#tab-checkboxes');
    checkboxContainer.empty();
    
    $('#tabs ul li').each(function(index) {
        if (index > 0) { 
            const tabText = $(this).find('a').text().replace('×', '').trim();
            const tabId = $(this).attr('aria-controls');
            checkboxContainer.append(
                `<label><input type="checkbox" value="${tabId}"> ${tabText}</label>`
            );
        }
    });
}

// Custom validation methods
$.validator.addMethod("minLessThanMax", function(value, element, params) {
    const minVal = parseInt($(params.minField).val());
    const maxVal = parseInt($(params.maxField).val());
    return minVal <= maxVal;
}, "Minimum value must be less than or equal to maximum value.");

$.validator.addMethod("tableSizeCheck", function(value, element) {
    const minColumn = parseInt($('#minColumn').val());
    const maxColumn = parseInt($('#maxColumn').val());
    const minRow = parseInt($('#minRow').val());
    const maxRow = parseInt($('#maxRow').val());
    
    if (isNaN(minColumn) || isNaN(maxColumn) || isNaN(minRow) || isNaN(maxRow)) {
        return true;
    }
    
    const totalCells = (maxColumn - minColumn + 1) * (maxRow - minRow + 1);
    return totalCells <= MAX_CELLS;
}, `Table is too large! The table would have more than ${MAX_CELLS} cells. Please enter a smaller range.`);

// Document ready function
$(document).ready(function() {
    // Initialize tabs
    $('#tabs').tabs();
    
    // Initialize sliders with two-way binding
    createSliderBinding('#minColumn', '#slider-minColumn', MIN_LIMIT, MAX_LIMIT);
    createSliderBinding('#maxColumn', '#slider-maxColumn', MIN_LIMIT, MAX_LIMIT);
    createSliderBinding('#minRow', '#slider-minRow', MIN_LIMIT, MAX_LIMIT);
    createSliderBinding('#maxRow', '#slider-maxRow', MIN_LIMIT, MAX_LIMIT);
    
    // jQuery validation setup and rules
    $('#table_form').validate({
        rules: {
            minColumn: {
                required: true,
                number: true,
                min: MIN_LIMIT,
                max: MAX_LIMIT
            },
            maxColumn: {
                required: true,
                number: true,
                min: MIN_LIMIT,
                max: MAX_LIMIT,
                minLessThanMax: {
                    minField: '#minColumn',
                    maxField: '#maxColumn'
                },
                tableSizeCheck: true
            },
            minRow: {
                required: true,
                number: true,
                min: MIN_LIMIT,
                max: MAX_LIMIT
            },
            maxRow: {
                required: true,
                number: true,
                min: MIN_LIMIT,
                max: MAX_LIMIT,
                minLessThanMax: {
                    minField: '#minRow',
                    maxField: '#maxRow'
                },
                tableSizeCheck: true
            }
        },
        messages: {
            minColumn: {
                required: "Please enter a minimum column value.",
                number: "Please enter a valid number.",
                min: `Value must be at least ${MIN_LIMIT}.`,
                max: `Value must be at most ${MAX_LIMIT}.`
            },
            maxColumn: {
                required: "Please enter a maximum column value.",
                number: "Please enter a valid number.",
                min: `Value must be at least ${MIN_LIMIT}.`,
                max: `Value must be at most ${MAX_LIMIT}.`
            },
            minRow: {
                required: "Please enter a minimum row value.",
                number: "Please enter a valid number.",
                min: `Value must be at least ${MIN_LIMIT}.`,
                max: `Value must be at most ${MAX_LIMIT}.`
            },
            maxRow: {
                required: "Please enter a maximum row value.",
                number: "Please enter a valid number.",
                min: `Value must be at least ${MIN_LIMIT}.`,
                max: `Value must be at most ${MAX_LIMIT}.`
            }
        },
        errorPlacement: function(error, element) {
            error.insertAfter(element.next('.slider'));
        },
        submitHandler: function(form) {
            const minColumn = parseInt($('#minColumn').val());
            const maxColumn = parseInt($('#maxColumn').val());
            const minRow = parseInt($('#minRow').val());
            const maxRow = parseInt($('#maxRow').val());
            
            // Create tab label
            const tabLabel = `[${minColumn},${maxColumn}] x [${minRow},${maxRow}]`;
            const tabId = `tab-${tabCounter}`;
            
            
            // Generate table HTML
            const tableHTML = generateTableHTML(minColumn, maxColumn, minRow, maxRow);
            
            // Add new tab
            const tabTemplate = `<li><a href="#${tabId}">${tabLabel}</a> <span class="ui-icon ui-icon-close" role="presentation">×</span></li>`;
            $('#tabs ul').append(tabTemplate);
            $('#tabs').append(`<div id="${tabId}">${tableHTML}</div>`);
            
            // Refresh tabs
            $('#tabs').tabs('refresh');
            
            // Switch to new tab
            const newTabIndex = $('#tabs ul li').length - 1;
            $('#tabs').tabs('option', 'active', newTabIndex);
            
            // Update tab checkboxes
            updateTabCheckboxes();
            
            tabCounter++;
            return false;
        }

        
    });
    
    // Tab close button functionality
    $('#tabs').on('click', 'span.ui-icon-close', function() {
        const panelId = $(this).closest('li').remove().attr('aria-controls');
        $('#' + panelId).remove();
        $('#tabs').tabs('refresh');
        updateTabCheckboxes();
    });
    
    // Delete all tables button
    $('#deleteAllTabs').on('click', function() {
        $('#tabs ul li').each(function(index) {
            if (index > 0) {
                const panelId = $(this).attr('aria-controls');
                $('#' + panelId).remove();
                $(this).remove();
            }
        });
        $('#tabs').tabs('refresh');
        updateTabCheckboxes();
    });
    
    // Delete selected tables button
    $('#deleteSelectedTabs').on('click', function() {
        $('#tab-checkboxes input[type="checkbox"]:checked').each(function() {
            const tabId = $(this).val();
            $(`#tabs ul li[aria-controls="${tabId}"]`).remove();
            $(`#${tabId}`).remove();
        });
        $('#tabs').tabs('refresh');
        updateTabCheckboxes();
    });
    updatePreviewTable();

});