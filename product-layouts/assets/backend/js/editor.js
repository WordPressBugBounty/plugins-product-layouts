;(function ($) {
    $(document).ready(function () {

        /**
         * Wrapper
         */
        var WRAPPER = $('#wpte-preview-wrapper').attr('template-wrapper');
        function WPTERegExp(par = '') {
            return new RegExp(par, "g");
        }

        /**
         * The live preview is an iframe with its own document; every change goes
         * through PreviewController. These helpers are the only way the editor
         * touches the preview, so one fix covers every control type.
         */
        function previewReady() {
            return !!(window.PreviewController && window.PreviewController.isIframeReady);
        }
        function previewCss(css, selector, responsive) {
            if (window.PreviewController) {
                window.PreviewController.injectStyles(css, selector, responsive);
            }
        }
        function previewClasses(selector, removeClasses, addClass) {
            if (window.PreviewController) {
                window.PreviewController.updateClasses(selector, removeClasses, addClass);
            }
        }
        function previewText(selector, text) {
            if (window.PreviewController) {
                window.PreviewController.updateText(selector, text);
            }
        }
        function previewIcon(selector, iconClass) {
            if (window.PreviewController) {
                window.PreviewController.updateIcon(selector, iconClass);
            }
        }
        function previewFind(selector) {
            return previewReady() ? $(window.PreviewController.iframeDoc).find(selector) : $();
        }

        /**
         * The unit of a slider or dimensions input: the "unit" attribute the unit
         * buttons keep up to date, else the checked unit button, else "px".
         * Before, a slider without a saved unit wrote "3undefined" into the preview.
         */
        function unitOf($input) {
            var unit = $input.attr('unit');
            if (unit) {
                return unit;
            }
            var base = ($input.attr('input-id') || String($input.attr('name') || '').replace(/-(size|top|right|bottom|left)$/, ''));
            var $choice = $('input[name="' + base + '-choices"]');
            if ($choice.length) {
                var checked = $choice.filter(':checked').val();
                if (checked) {
                    return checked;
                }
                if ($choice.attr('type') === 'hidden') {
                    return $choice.val() || 'px';
                }
            }
            return 'px';
        }

        /**
         * Setting Draggable
         */
        // $( "#wpte_dragable" ).draggable({ handle: ".wpte-single-settings-card-header" });
        $( "#wpte_setting_bar" ).resizable({
            minWidth: 210,
            maxWidth: 500,
            resize: function(event, ui) {
                document.documentElement.style.setProperty('--wpte-sidebar-width', ui.size.width + 'px');
                $('#wpte_setting_bar').attr('data-width', ui.size.width);
            }
        });

        $('.wpte-sidebar-toggler').on('click', function() {
            var data_visibale   = $('#wpte_setting_bar').attr('data-visibale');
            var settingBarWidth = $("#wpte_setting_bar").attr('data-width');

            if ( settingBarWidth ) {
                settingBarWidth = settingBarWidth;
            } else {
                settingBarWidth = 300;
            }

            if( data_visibale == "true" ) {
                $('#wpte_setting_bar').attr('data-visibale', 'false');
                $(this).html('<i class="wpte-icon icon-arrow-7"></i>');
            } else {
                $('#wpte_setting_bar').attr('data-visibale', 'true');
                $(this).html('<i class="wpte-icon icon-arrow-6"></i>');
            }
        });

        $('.wpte-editor-avatar svg').on('mouseover', function(){
            $('.wpte-editor-dropdown-menu').slideDown();
        });
        $('.wpte-single-settings-card-header').on('mouseleave', function(){
            $('.wpte-editor-dropdown-menu').slideUp();
        });

        $('.wpte-editor-go-back').on('click', function() {
            window.history.back();
        });

        // Control Tabs
        function Wpte_control_tabs() {
            $('.wpte-product-control-type-tabs .wpte-product-type-control-tab-child:first-child').addClass('wpte-product-control-tab-active');
            $('.wpte-product-control-type-tabs .wpte-product-form-control-content-tabs:first-child').removeClass('wpte-product-form-control-tabs-close');
            $(document.body).on("click", ".wpte-product-type-control-tab-child", function () {
                $(this).siblings().removeClass("wpte-product-control-tab-active");
                $(this).addClass('wpte-product-control-tab-active');
                var index = $(this).index();
                $(this).parent().parent('.wpte-product-form-control-content-tabs').next().children('.wpte-product-form-control-content-tabs').addClass('wpte-product-form-control-tabs-close');
                $(this).parent().parent('.wpte-product-form-control-content-tabs').next().children('.wpte-product-form-control-content-tabs:eq(' + index + ')').removeClass('wpte-product-form-control-tabs-close');

            });
        }

        /**
         * Get Products: re-renders the product area of the preview from the
         * current form (query, columns, texts, switches).
         */
        function get_wpte_products(lid, data) {
            if (window.PreviewController) {
                window.PreviewController.setLoading(true);
            }
            setTimeout(() => {
                var rawdata = $("#wpte-editor-update-form").serializeArray();
                rawdata = rawdata.filter(function(item) {
                    return item.value.trim() !== ''; // Exclude fields with empty values or only spaces
                });
                $.ajax({
                    type: 'POST',
                    url: wpteEditor.ajaxUrl,
                    data: {
                        action: "wpte_get_productc",
                        id: lid,
                        data: data,
                        rawdata: rawdata,
                        _nonce: wpteEditor.wpte_nonce
                    },
                    success: function (response) {
                        if (window.PreviewController) {
                            window.PreviewController.setLoading(false);
                            window.PreviewController.updateContent(response ? response : "No product found!");
                        }
                    },
                    error: function (data) {
                        if (window.PreviewController) {
                            window.PreviewController.setLoading(false);
                        }
                    }
                });
            }, 3);
        }

        /**
         * Category DropDown using select2
         */
        $('.wpte-product-category-list').each(function (e) {
            var id = $(this).attr('id');
            // The list hangs on the page body: inside the settings column it was placed over its own box once the
            // column was scrolled, so the click that opened it also picked an option (1.4.7).
            $('#' + id).select2({
                dropdownParent: $(document.body)
            });

            $('#' + id).on('change', function (e) {
                var lid = $("#wpte-layouts-id").val();
                var Value = $('#' + id).val();
                get_wpte_products(lid, Value);

                // Condition

            });
        });

        /**
         * Product Per Page
         */
        $('.wpte-product-input-type-number').each(function (e) {
            var id = $(this).attr('id');
            var loader = $('#' + id).attr('loader');
            if (loader) {
                $('#' + id).on('input', function () {
                    var lid = $("#wpte-layouts-id").val();
                    var Value = $('#' + id).val();
                    get_wpte_products(lid, Value);
                });
            }
        });

        /**
         * Settings Main Tabs
         */
        function Wpte_settings_main_tabs() {
            $(".wpte-start-tabs-header li:first").addClass("active");
            $(".wpte-layout-content-tabs:first").addClass("active");
            $(".wpte-start-tabs-header li").on("click", function () {
                $(".wpte-start-tabs-header li").removeClass("active");
                $(".wpte-layout-content-tabs").removeClass("active");
                $(this).addClass("active");
                var activeTab = $(this).attr("ref");
                $(activeTab).addClass("active");
            });
        }

        /**
         * Settings Section Accrodion
         */
        function Wpte_section_admin_accordion() {
            $(".wpte-ac-admin-section-body:first").addClass("wpte-ac-active");
            $(".wpte-ac-admin-section-head .dashicons:first").removeClass("dashicons-arrow-right");
            $(".wpte-ac-admin-section-head .dashicons:first").addClass("dashicons-arrow-down");
            $(".wpte-ac-admin-section-head").on("click", function () {
                if ($(this).next().hasClass('wpte-ac-active')) {
                    $(".wpte-ac-admin-section-body").removeClass("wpte-ac-active");
                    $(this).children('span').removeClass("dashicons-arrow-down");
                    $(this).children('span').addClass("dashicons-arrow-right");
                } else {
                    if ( ! $(this).hasClass('wpte-po-element') ) {
                        $(".wpte-ac-admin-section-body").removeClass("wpte-ac-active");
                        $(this).next().addClass("wpte-ac-active");
                        $(".wpte-ac-admin-section-head .dashicons").addClass("dashicons-arrow-right");
                        $(".wpte-ac-admin-section-head .dashicons").removeClass("dashicons-arrow-down");
                        $(this).children('span').removeClass("dashicons-arrow-right");
                        $(this).children('span').addClass("dashicons-arrow-down");
                    }
                }

            })
        }

        /**
         * Settings Inner Accrodion
         */
        function Wpte_inner_accordion() {
            $(document).on( 'click', '.wpte-product-control-accordion-title', function(){
                if ( ! $(this).hasClass('wpte-po-element') ) {
                    $(this).parent(".wpte-product-control-content").find(".wpte-product-control-accordion-body").slideToggle();
                    $(this).parent(".wpte-product-control-content").find(".wpte-product-control-accordion-title span").toggleClass('dashicons-arrow-right');
                    $(this).parent(".wpte-product-control-content").find(".wpte-product-control-accordion-title span").toggleClass('dashicons-arrow-down');
                    $(this).parent(".wpte-product-control-content").prevAll(".wpte-product-control-content").find(".wpte-product-control-accordion-body").slideUp();
                    $(this).parent(".wpte-product-control-content").nextAll(".wpte-product-control-content").find(".wpte-product-control-accordion-body").slideUp();
                    $(this).parent(".wpte-product-control-content").prevAll(".wpte-product-control-content").find(".wpte-product-control-accordion-title span").removeClass('dashicons-arrow-down');
                    $(this).parent(".wpte-product-control-content").prevAll(".wpte-product-control-content").find(".wpte-product-control-accordion-title span").addClass('dashicons-arrow-right');
                    $(this).parent(".wpte-product-control-content").nextAll(".wpte-product-control-content").find(".wpte-product-control-accordion-title span").removeClass('dashicons-arrow-down');
                    $(this).parent(".wpte-product-control-content").nextAll(".wpte-product-control-content").find(".wpte-product-control-accordion-title span").addClass('dashicons-arrow-right');
                }
            });
        }

        /**
         * Settings Update to DB using AJAX
         */
        function wpte_editor_update_form(id, rawdata, selector, action, saving, saved) {

            $.ajax({
                type: 'POST',
                url: wpteEditor.ajaxUrl,
                data: {
                    action: action,
                    _nonce: wpteEditor.wpte_nonce,
                    wpteid: id,
                    rawdata: rawdata,
                },
                beforeSend: function () {
                    selector.text(saving);
                },
                success: function (response) {
                    selector.text(saved);
                },
                complete: function () {

                },
                error: function (data) {
                    console.log("Error")
                }

            });
        }

        $("#wpte-editor-update-form").on('submit', function (e) {
            e.preventDefault();

            $("#wpte-submit-editor-form").text('Saving...');

            setTimeout(() => {
                var id = $("#wpte-layouts-id").val();
                var rawdata = $(this).serializeArray();
                var selector = $("#wpte-submit-editor-form");
                var action = "wpte_editor_update_form";
                var saving   = 'Saving...';
                var saved   = 'Saved';

                // Filter out fields with empty values
                rawdata = rawdata.filter(function(item) {
                    return item.value.trim() !== ''; // Exclude fields with empty values or only spaces
                });

                wpte_editor_update_form(id, rawdata, selector, action, saving, saved);
            }, 3);
        });

        $(".wpte-change-shortcode-name").on('submit', function(e){
            e.preventDefault();
            var id = $("#wpte-shortcode-name-id").val();
            var data = $("#wpte-shortcode-name").val();
            var selector = $(".wpte-change-shortcode-name button");
            var action = "wpte_shortcode_update_name";
            var saving   = 'Updating...';
            var saved   = 'Updated';
            wpte_editor_update_form(id, data, selector, action, saving, saved);
        });

        // Footer Reload: throw away unsaved changes by loading the saved layout again.
        $("#wpte-reload-editor").on('click', function (e) {
            e.preventDefault();
            window.location.reload();
        });

        // Header shortcode name change (new header layout)
        $("#addonsstylenamechange").on('click', function(e){
            e.preventDefault();
            var $form = $('#wpte-shortcode-name-change-submit');
            var id = $form.find('input[name="addonsstylenameid"]').val();
            var data = $form.find('input[name="addonsstylename"]').val();
            var selector = $(this);
            var action = "wpte_shortcode_update_name";
            var saving   = 'Saving...';
            var saved   = 'Saved';
            wpte_editor_update_form(id, data, selector, action, saving, saved);
        });

        // Copy shortcode from preview sub-header
        $(document.body).on('click', '.wpte-copy-btn', function(e){
            e.preventDefault();
            var $btn = $(this);
            var text = $btn.attr('data-shortcode') || $btn.closest('.wpte-header-shortcode').find('.wpte-shortcode-text').text().trim();
            var orig = $btn.html();
            var checkSVG = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"></path></svg>';
            function showCopied(){ $btn.html(checkSVG); setTimeout(function(){ $btn.html(orig); }, 3000); }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(function(){ showCopied(); }).catch(function(){
                    var $temp = $('<textarea>');
                    $('body').append($temp);
                    $temp.val(text).select();
                    document.execCommand('copy');
                    $temp.remove();
                    showCopied();
                });
            } else {
                var $temp = $('<textarea>');
                $('body').append($temp);
                $temp.val(text).select();
                document.execCommand('copy');
                $temp.remove();
                showCopied();
            }
        });

        /**
         *
         * Responsive Controler
         */
        function Wpte_Product_layout_responsive_control() {
            $('.wpte-product-form-control').each(function (e) {
                if ($(this).hasClass('wpte-product-form-responsive-tab')) {
                    $(this).addClass('wpte-product-responsive-display-none');
                } else if ($(this).hasClass('wpte-product-form-responsive-mobile')) {
                    $(this).addClass('wpte-product-responsive-display-none');
                }
            });
            $(document.body).on("click", ".wpte-form-responsive-switcher-desktop", function () {
                $("#wpte-editor-update-form").toggleClass('wpte-responsive-switchers-open');
                $(".wpte-form-responsive-switcher-tablet").removeClass('active');
                $(".wpte-form-responsive-switcher-mobile").removeClass('active');
                $(".wpte-product-form-responsive-laptop").removeClass('wpte-product-responsive-display-none');
                $(".wpte-product-form-responsive-tab").addClass('wpte-product-responsive-display-none');
                $(".wpte-product-form-responsive-mobile").addClass('wpte-product-responsive-display-none');

                if (window.PreviewController) {
                    PreviewController.switchDevice('desktop');
                }
            });
            $(document.body).on("click", ".wpte-form-responsive-switcher-tablet", function () {
                $(".wpte-form-responsive-switcher-tablet").addClass('active');
                $(".wpte-form-responsive-switcher-mobile").removeClass('active');
                $(".wpte-product-form-responsive-laptop").addClass('wpte-product-responsive-display-none');
                $(".wpte-product-form-responsive-tab").removeClass('wpte-product-responsive-display-none');
                $(".wpte-product-form-responsive-mobile").addClass('wpte-product-responsive-display-none');

                if (window.PreviewController) {
                    PreviewController.switchDevice('tablet');
                }
            });
            $(document.body).on("click", ".wpte-form-responsive-switcher-mobile", function () {
                $(".wpte-form-responsive-switcher-tablet").removeClass('active');
                $(".wpte-form-responsive-switcher-mobile").addClass('active');
                $(".wpte-product-form-responsive-laptop").addClass('wpte-product-responsive-display-none');
                $(".wpte-product-form-responsive-tab").addClass('wpte-product-responsive-display-none');
                $(".wpte-product-form-responsive-mobile").removeClass('wpte-product-responsive-display-none');

                if (window.PreviewController) {
                    PreviewController.switchDevice('mobile');
                }
            });
        }

        /**
         * Multiple Selector Handler
         */
        function Wpte_Multiple_Selector_Handler($value) {
            return $value.replace(/{{[0-9a-zA-Z.?:_-]+}}/g, function (match, contents, offset, input_string) {
                var m = match.replace(/{{/g, "").replace(/}}/g, "");
                var arr = m.split('.');
                if (m.indexOf("SIZE") != -1) {
                    m = m.replace(/.SIZE/g, $("#" + arr[0] + '-size').val());
                }
                if (m.indexOf("UNIT") != -1) {
                    m = m.replace(/.UNIT/g, $("#" + arr[0] + '-choices').val());
                }
                if (m.indexOf("VALUE") != -1) {
                    m = m.replace(/.VALUE/g, $("#" + arr[0]).val());
                }
                m = m.replace(WPTERegExp(arr[0]), '');
                return m;
            });
        }

        /**
         * Selector keys from a control's retundata, with {{KEY}} and {{WRAPPER}} filled in.
         */
        function selectorFor(key, $input) {
            if (key.indexOf('{{KEY}}') != -1) {
                key = key.replace(WPTERegExp("{{KEY}}"), String($input.attr('name') || '').split('saarsa')[1]);
            }
            return key.replace(WPTERegExp("{{WRAPPER}}"), WRAPPER);
        }

        /**
         * The box shadow or text shadow value of a "custom" group (the sliders and
         * the colour of one shadow popover), as the saved stylesheet builds it.
         * Returns "" when every size is 0 or empty, which removes the rule.
         */
        function customShadowValue($custom) {
            var parts = $custom.split("|||||");
            var $id = parts[0];
            if (parts[1] === 'text-shadow') {
                var $color = $('#' + $id + "-color").val();
                var $blur = $('#' + $id + "-blur-size").val();
                var $horizontal = $('#' + $id + "-horizontal-size").val();
                var $vertical = $('#' + $id + "-vertical-size").val();
                var $true = (($blur === '0' && $horizontal === '0' && $vertical === '0') || !$blur || !$horizontal || !$vertical) ? true : false;
                return $true === false ? 'text-shadow: ' + $horizontal + 'px ' + $vertical + 'px ' + $blur + 'px ' + $color + ';' : 'text-shadow:;';
            }
            if (parts[1] === 'box-shadow') {
                var shadowOn = $('#' + $id + '-shadow');
                var type = $('input[name="' + $id + '-type"]:checked').val() || '',
                    color = $('#' + $id + "-color").val(),
                    blur = $('#' + $id + "-blur-size").val(),
                    spread = $('#' + $id + "-spread-size").val(),
                    horizontal = $('#' + $id + "-horizontal-size").val(),
                    vertical = $('#' + $id + "-vertical-size").val(),
                    wtrue = ((blur === '0' && spread === '0' && horizontal === '0' && vertical === '0') || !blur || !spread || !horizontal || !vertical) ? true : false;
                if (shadowOn.length && !shadowOn.prop('checked')) {
                    wtrue = true;
                }
                return wtrue === false ? 'box-shadow: ' + type + ' ' + horizontal + 'px ' + vertical + 'px ' + blur + 'px ' + spread + 'px ' + color + ';' : 'box-shadow:;';
            }
            return '';
        }

        /**
         * Applies a slider, colour or dimensions input to the preview, from its retundata.
         * Used by every handler below, so the preview and the saved CSS stay in step.
         * @param {jQuery} $input the control's input
         * @param {Function} valueFor function(selectorCss) returning the css to inject
         */
        function applyRetundata($input, valueFor) {
            if (!$input.attr("retundata")) {
                return;
            }
            var $data;
            try {
                $data = JSON.parse($input.attr("retundata"));
            } catch (e) {
                return;
            }
            $.each($data, function (el, obj) {
                var cls = selectorFor(el, $input);
                var Cval = valueFor(obj);
                if (Cval === null) {
                    return;
                }
                if (Cval.indexOf("{{") != -1) {
                    Cval = Wpte_Multiple_Selector_Handler(Cval);
                }
                previewCss(Cval, cls, $input.attr('responsive'));
            });
        }

        /**
         * Slider: the value with its unit, or the shadow value for a "custom" slider.
         */
        function applySlider($input, val) {
            var $custom = $input.attr("custom");
            if ($custom) {
                var shadow = customShadowValue($custom);
                applyRetundata($input, function () { return shadow; });
                return;
            }
            var unit = unitOf($input);
            applyRetundata($input, function (obj) {
                return String(obj).replace(WPTERegExp("{{SIZE}}"), val).replace(WPTERegExp("{{UNIT}}"), unit);
            });
        }

        /**
         * Range Slider
         */
        function WpteFormSliderINT(ID = '') {
            var $this = $('.wpte-product-form-slider');
            if (ID !== '') {
                $this = ID.find('.wpte-product-form-slider');
            }

            $this.each(function (key, value) {
                var $This = $(this);

                var $input = $This.siblings('.wpte-product-form-slider-input').children('input');
                var step = parseFloat($(this).siblings('.wpte-product-form-slider-input').children('input').attr('step'));
                var min = parseFloat($(this).siblings('.wpte-product-form-slider-input').children('input').attr('min'));
                var max = parseFloat($(this).siblings('.wpte-product-form-slider-input').children('input').attr('max'));
                var decimals;
                if (step % 1 == 0) {
                    decimals = 0;
                } else if (step % 0.1 == 0) {
                    decimals = 1;
                } else if (step % 0.01 == 0) {
                    decimals = 2;
                } else {
                    decimals = 3;
                }

                noUiSlider.create(value, {
                    animate: true,
                    start: $input.val(),
                    step: step,
                    connect: 'lower',
                    range: {
                        'min': min,
                        'max': max
                    },
                    format: wNumb({
                        decimals: decimals
                    })
                });

                value.noUiSlider.on('slide', function (val) {
                    $input.val(val);
                    applySlider($input, val);
                });
            });

            $(".wpte-product-form-slider-input input").on("keyup input", function () {
                var $input = $(this);
                var html5Slider = $(this).parent().siblings('.wpte-product-form-slider');
                html5Slider = html5Slider[0];
                var val = $(this).val();
                if (html5Slider && html5Slider.noUiSlider) {
                    html5Slider.noUiSlider.set(val);
                }
                applySlider($input, val);
            });

            $(".wpte-product-control-type-slider .wpte-product-form-units-choices-label").click(function () {
                var id = "#" + $(this).attr('for');
                var input = $(this).parent().siblings('.wpte-product-form-control-input-wrapper').children('.wpte-product-form-slider-input').children('input');
                input.attr('min', $(id).attr('min'));
                input.attr('max', $(id).attr('max'));
                input.attr('step', $(id).attr('step'));
                input.attr('unit', $(id).val());
                var step = parseFloat($(id).attr('step'));
                var min = parseFloat($(id).attr('min'));
                var max = parseFloat($(id).attr('max'));
                var start = input.attr('default-value');
                var decimals;
                if (step % 1 == 0) {
                    decimals = 0;
                } else if (step % 0.1 == 0) {
                    decimals = 1;
                } else if (step % 0.01 == 0) {
                    decimals = 2;
                } else {
                    decimals = 3;
                }

                var html5Slider = $(this).parent().siblings('.wpte-product-form-control-input-wrapper').children('.wpte-product-form-slider');
                html5Slider = html5Slider[0];
                html5Slider.noUiSlider.updateOptions({
                    start: start,
                    step: step,
                    range: {
                        'min': min,
                        'max': max
                    },
                    format: wNumb({
                        decimals: decimals
                    })
                });
                // The unit is part of the value: show the preview with the new unit at once.
                setTimeout(function () {
                    if (input.val() !== '') {
                        applySlider(input, input.val());
                    }
                }, 0);
            });

        }

        /**
         * Dimentions
         */
        function wpte_product_dimention() {
            $(".wpte-product-form-link-dimensions").on("click", function () {
                $(this).toggleClass("link-dimensions-unlink");
            });

            $(".wpte-product-control-type-dimensions .wpte-product-form-units-choices-label").click(function () {
                var id = "#" + $(this).attr('for');
                var input = $(this).parent().siblings('.wpte-product-form-control-input-wrapper').children('.wpte-product-control-dimentions').children('li').children('input');
                input.attr('min', $(id).attr('min'));
                input.attr('max', $(id).attr('max'));
                input.attr('step', $(id).attr('step'));
                input.attr('unit', $(id).val());
                // The unit is part of the value: show the preview with the new unit at once.
                setTimeout(function () {
                    input.first().trigger('input');
                }, 0);
            });

            $(".wpte-product-control-dimention input").on("input", function () {
                var $this = $(this);
                if ($this.parent().siblings('.wpte-product-control-dimention').children('.wpte-product-form-link-dimensions').hasClass('link-dimensions-unlink')) {
                    if ($this.val() === '') {
                        $this.val(0);
                    }
                    var $siblings = $this.parent().siblings('.wpte-product-control-dimention').children('input');
                    $.each($siblings, function (e, o) {
                        if ($(this).val() === '') {
                            $(this).val(0);
                        }
                    });
                } else {
                    var value = $this.val();
                    $this.parent().siblings('.wpte-product-control-dimention').children('input').val(value);
                }

                var $input = $this;
                var $InputID = $input.attr('input-id');
                var UNIT = $InputID + '-choices';
                var TOP = $InputID + '-top';
                var RIGHT = $InputID + '-right';
                var BOTTOM = $InputID + '-bottom';
                var LEFT = $InputID + '-left';
                if ($input.attr('type') !== 'radio') {
                    var unit = unitOf($input);
                    var hidden = $("input[name=\"" + UNIT + "\"]");
                    if (hidden.attr('type') === 'hidden') {
                        unit = $('#' + UNIT).val() || unit;
                    } else if (hidden.filter(':checked').length) {
                        unit = hidden.filter(':checked').val();
                    }
                    applyRetundata($input, function (obj) {
                        return String(obj).replace(WPTERegExp("{{UNIT}}"), unit)
                            .replace(WPTERegExp("{{TOP}}"), $('#' + TOP).val())
                            .replace(WPTERegExp("{{RIGHT}}"), $('#' + RIGHT).val())
                            .replace(WPTERegExp("{{BOTTOM}}"), $('#' + BOTTOM).val())
                            .replace(WPTERegExp("{{LEFT}}"), $('#' + LEFT).val());
                    });
                }

            });
        }

        /**
         * Select Field
         */
        function Wpte_selector_control() {
            $('.wpte-product-select-input').each(function (e) {
                var id = $(this).attr('id');
                var loader = $('#' + id).attr('loader');
                // On the page body, as above: a list hung on its field opened over its own box in a scrolled column
                // and the opening click picked an option.
                $('#' + id).select2({
                    dropdownParent: $(document.body)
                });

                if (loader) {

                    $('#' + id).on('change', function (e) {
                        var lid = $("#wpte-layouts-id").val();
                        var Value = $('#' + id).val();
                        get_wpte_products(lid, Value);
                    });
                }
            });

            $(".wpte-product-control-type-select select").on("change", function (e) {
                var $input = $(this);
                if ($input.attr("retundata")) {
                    var id = $(this).attr('id');
                    var arr = [];
                    $("#" + id + " option").each(function () {
                        arr.push($(this).val());
                    });
                    var $data;
                    try {
                        $data = JSON.parse($input.attr("retundata"));
                    } catch (err) {
                        return;
                    }
                    $.each($data, function (key, obj) {
                        var cls = selectorFor(key, $input);
                        $.each(obj, function (k, o) {
                            if (o.type === 'CSS') {
                                // An empty choice ("Default", "None") removes the rule, as the saved CSS does.
                                var Cval = $input.val() === '' ? String(o.value).replace(/\{\{VALUE\}\}.*$/, '') : String(o.value).replace(WPTERegExp("{{VALUE}}"), $input.val());
                                previewCss(Cval, cls, $input.attr('responsive'));
                            } else {
                                previewClasses(cls, arr, $input.val());
                            }

                        });
                    });

                }

            });
        }

        /**
         * Mini Color
         */
        function Wpte_product_minicolor_control() {
            $('.wpte-product-minicolor').each(function () {
                $(this).minicolors({
                    control: $(this).attr('data-control') || 'hue',
                    defaultValue: $(this).attr('data-defaultValue') || '',
                    format: $(this).attr('data-format') || 'hex',
                    keywords: $(this).attr('data-keywords') || 'transparent' || 'initial' || 'inherit',
                    inline: $(this).attr('data-inline') === 'true',
                    letterCase: $(this).attr('data-letterCase') || 'lowercase',
                    opacity: $(this).attr('data-opacity'),
                    position: $(this).attr('data-position') || 'bottom left',
                    swatches: $(this).attr('data-swatches') ? $(this).attr('data-swatches').split('|') : [],
                    change: function (value, opacity) {
                        if (!value)
                            return;
                        if (opacity)
                            value += ', ' + opacity;
                        if (typeof console === 'object') {
                            // console.log(value);
                        }
                    },
                    theme: 'bootstrap'
                });
            });

            $(".wpte-product-control-type-color input").on("keyup change", function () {
                var $input = $(this);
                var $custom = $input.attr("custom");
                if ($custom) {
                    var shadow = customShadowValue($custom);
                    applyRetundata($input, function () { return shadow; });
                    return;
                }
                applyRetundata($input, function (obj) {
                    return String(obj).replace(WPTERegExp("{{VALUE}}"), $input.val());
                });
                if ($input.val() === '') {
                    $input.siblings('.minicolors-swatch').children('.minicolors-swatch-color').css('background-color', 'transparent');
                }
            });
        }

        /**
         * Gradient Color
         */
        function Wpte_product_gradient_color_control() {
            $(".wpte-product-gradient-color").each(function (i, v) {
                $(this).coloringPick({
                    "show_input": true,
                    "theme": "dark",
                    'destroy': false,
                    change: function (val) {
                        var $This = $(this).children('input');
                        var _VALUE = $This.val();
                        var $id = $This.attr('background');
                        var $imagecheck = $("#" + $id + "-img").is(":checked");
                        var $imagesource = $('input[name="' + $id + '-select"]:checked').val();
                        var $Image = ($imagecheck === true ? ($imagesource === 'media-library' ? $("#" + $id + "-image").val() : $("#" + $id + "-url").val()) : '');
                        var wordcount = String(val || '').split(/\b[\s,\.-:;]*/).length;
                        var limitWord = 23;
                        var $BACKGROUND;
                        if (_VALUE === '') {
                            // Cleared: remove the rule, as the saved CSS does.
                            $BACKGROUND = 'background:;';
                        } else if ($Image === '') {
                            if (wordcount < limitWord) {
                                $BACKGROUND = 'background: ' + _VALUE + ';';
                            } else {
                                $BACKGROUND = ' background:-ms-' + _VALUE + '; background:-webkit-' + _VALUE + '; background:-moz-' + _VALUE + '; background:-o-' + _VALUE + '; background:' + _VALUE + ';';
                            }
                        } else {
                            if (wordcount < limitWord) {
                                $BACKGROUND = 'background:linear-gradient(0deg, ' + _VALUE + ' 0%, ' + _VALUE + ' 100%), url(\'' + $Image + '\') ' + $("#" + $id + "-repeat").val() + ' ' + $("#" + $id + "-position").val() + ';';
                            } else {
                                $BACKGROUND = 'background:' + _VALUE + ', url(\'' + $Image + '\' ) ' + $("#" + $id + "-repeat").val() + ' ' + $("#" + $id + "-position-lap").val() + ';';
                            }
                        }
                        applyRetundata($This, function () { return $BACKGROUND; });
                    },
                });
            });
        }

        /**
         * Popover Control
         */
        function Wpte_popover_control() {
            $(document.body).on("click", ".wpte-product-popover-set", function (event) {
                $(".wpte-product-form-control").not($(this).parents()).removeClass('popover-active');
                $(this).closest(".wpte-product-form-control").toggleClass('popover-active');
                event.stopPropagation();
            });
        }

        /**
         * Choose Control
         */
        function Wpte_product_choose() {
            $(document.body).on("click", ".wpte-product-control-type-choose input", function (e) {
                var name = $(this).attr('name');
                var $value = $(this).val();
                var $input = $(this).parent('.wpte-product-form-choices');
                if ($input.attr("retundata")) {
                    var arr = [];
                    $("input[name=\"" + name + "\"]").each(function () {
                        arr.push($(this).val());
                    });
                    var $data;
                    try {
                        $data = JSON.parse($input.attr("retundata"));
                    } catch (err) {
                        $data = {};
                    }
                    $.each($data, function (key, obj) {
                        if (key.indexOf('{{KEY}}') != -1) {
                            key = key.replace(WPTERegExp("{{KEY}}"), name.split('saarsa')[1]);
                        }
                        $.each(obj, function (k, o) {
                            var cls = key.replace(WPTERegExp("{{WRAPPER}}"), WRAPPER);
                            if (o.type === 'CSS') {
                                var Cval = o.value.replace(WPTERegExp("{{VALUE}}"), $value);
                                previewCss(Cval, cls, $input.attr('responsive'));
                            } else {
                                previewClasses(cls, arr, $value);
                            }
                        });
                    });
                }
                // The shadow type (outline or inset) is part of the shadow value.
                if (/-type$/.test(name) && $('#' + name.replace(/-type$/, '') + '-blur-size').length) {
                    var $blur = $('#' + name.replace(/-type$/, '') + '-blur-size');
                    applySlider($blur, $blur.val());
                }

            });
        }

        /**
         * Page Shortcode
         */
        function Wpte_single_page_shortcode() {

            $(".wpte-card-info .wpte-card-heading").on('click', function(){
                $(this).next().slideToggle();
                $(this).find(".dashicons-arrow-down").toggleClass("card-icon-hide");
                $(this).find(".dashicons-arrow-right").toggleClass("card-icon-hide");
            });
        }

        /**
         * Product Icons: an icon control's value goes to the preview as the class of
         * the <i> the storefront renders for that control (icon_render()) and, for the
         * cart icons, into the cart button.
         */
        function Wpte_product_icons() {

            var SelectorClass = $('.wpte-product-admin-icon-selector');

            SelectorClass.each(function(i, v){

                var IconSelector = $('.wpte-product-admin-icon-selector .'+$(this).children().attr('class'));

                IconSelector.iconpicker();

                IconSelector.on('change', function() {
                    var id = $(this).attr('id');
                    var cls = String(IconSelector.val() || '');
                    previewIcon('.' + id + ' i', cls);
                    previewIcon('.' + id + ' .wpte-product-icon-render i', cls);
                });

            });
        }

        /**
         * Product Cart Icons
         */
        function Wpte_product_cart_icon() {

            var cartIcons = {
                'wpte-product-cart-icon':       { attr: 'add_cart',      target: '.ajax_add_to_cart i, .product_type_simple i' },
                'wpte-product-added-cart-icon': { attr: 'view_cart',     target: '.added_to_cart i' },
                'wpte-product-grouped-icon':    { attr: 'groupde_icon',  target: '.product_type_grouped i' },
                'wpte-product-external-icon':   { attr: 'external_icon', target: '.product_type_external i' },
                'wpte-product-variable-icon':   { attr: 'variable_icon', target: '.product_type_variable i' }
            };
            $.each(cartIcons, function (id, map) {
                $('#' + id).on('change', function() {
                    var cls = String($(this).val() || '');
                    var containers = '.wpte-product-add-cart-icon, .wpte-product-add-cart-icon-text';
                    previewFind(containers).attr(map.attr, cls);
                    $.each(map.target.split(','), function (i, t) {
                        previewIcon(containers.split(', ').map(function (c) { return c + ' ' + t.trim(); }).join(', '), cls);
                    });
                });
            });
        }

        /**
         * Text Render: a text or tooltip control's value goes to the preview as the
         * text of the span the storefront renders for that control (text_render()),
         * and for the cart texts into the cart button and its tooltip.
         */
        function Wpte_product_text_render() {
            var cartTexts = {
                'wpte-product-cart-text':     { attr: 'add_cart_text', target: '.product_type_simple .wpte-cart-text, .ajax_add_to_cart .wpte-cart-text', plain: '.wpte-product-add-cart-text .product_type_simple, .wpte-product-add-cart-text .ajax_add_to_cart' },
                'wpte-product-cart-view':     { attr: 'view_cart_text', target: '.added_to_cart .wpte-view-cart-text', plain: '.wpte-product-add-cart-text .added_to_cart' },
                'wpte-product-grouped-text':  { attr: 'groupde_text', target: '.product_type_grouped .wpte-groupde-text', plain: '.wpte-product-add-cart-text .product_type_grouped' },
                'wpte-product-external-text': { attr: 'external_text', target: '.product_type_external .wpte-external-text', plain: '.wpte-product-add-cart-text .product_type_external' },
                'wpte-product-variable-text': { attr: 'variable_text', target: '.product_type_variable .wpte-variable-text', plain: '.wpte-product-add-cart-text .product_type_variable' }
            };
            var cartTooltips = {
                'wpte-product-cart-tooltip':     '.product_type_simple',
                'wpte-product-grouped-tooltip':  '.product_type_grouped',
                'wpte-product-external-tooltip': '.product_type_external',
                'wpte-product-variable-tooltip': '.product_type_variable'
            };
            var Selector = $('.wpte-product-admin-text');
            Selector.each(function(i, v){
                var TextSelector = $('.wpte-product-admin-text .'+$(this).children().attr('class'));
                TextSelector.on('keyup input change', function(){
                    var id = $(this).attr('id');
                    var text = String(TextSelector.val() || '');
                    if (cartTexts[id]) {
                        previewFind('.wpte-product-add-cart-text, .wpte-product-add-cart-icon-text').attr(cartTexts[id].attr, text);
                        previewText('.wpte-product-add-cart-icon-text ' + cartTexts[id].target.split(', ').join(', .wpte-product-add-cart-icon-text '), text);
                        previewText(cartTexts[id].plain, text);
                        return;
                    }
                    if (cartTooltips[id]) {
                        previewFind('.wpte-product-cart-icon-render').each(function () {
                            if ($(this).find(cartTooltips[id]).length) {
                                $(this).find('.wpte-product-tooltip').text(text);
                            }
                        });
                        return;
                    }
                    previewText('.' + id, text);
                })
            });
        }

        /**
         * Condition
         */
        function Wpte_product_layout_condition(){
            $("[data-condition]").each(function (index, value) {
                $(this).addClass('wpte-product-form-conditionize');
            });

            $('.wpte-product-form-conditionize').conditionize();
        }

        /**
         * Switcher
         */
        function Wpte_product_layout_switcher() {
            $('.wpte-product-layout-switcher').on('change', function(){
                var not_loader = $(this).attr('not_loader'),
                ref_class  = $(this).attr('ref_calss'),
                lid = $("#wpte-layouts-id").val(),
                Value = $('#wpte_product_layout_cart_icon_switcher').val(),
                name = String($(this).attr('name') || '');

                // The Shadow switch of a shadow popover: the shadow value changes, not the products.
                if (/-shadow$/.test(name) && $('#' + name.replace(/-shadow$/, '') + '-blur-size').length) {
                    var $blur = $('#' + name.replace(/-shadow$/, '') + '-blur-size');
                    applySlider($blur, $blur.val());
                    return;
                }

                if ( 'yes' === not_loader ) {
                    previewFind('.' + ref_class).toggle();
                } else {
                    get_wpte_products(lid, Value);
                }

            });
        }

        /**
         * Font Family: the chosen Google font is loaded into the preview and set on
         * the control's selectors, the way the saved stylesheet does it.
         */
        function Wpte_font_family(){

            function applyFont(font, $input) {
                font = String(font || '');
                var family = font.replace(/\+/g, ' ').split(':')[0];
                if (family && window.PreviewController) {
                    window.PreviewController.loadFont(font.split(':')[0]);
                }
                applyRetundata($input, function (obj) {
                    return family === '' ? 'font-family:;' : String(obj).replace(WPTERegExp("{{VALUE}}"), family);
                });
            }

            $('.wpte-product-font-family').each(function (index, value) {

                const id = $(this).attr('id');
                const $input = $(this);

                $('#'+id).fontselect({
                    // systemFonts: ['Arial','Times+New+Roman', 'Verdana'],
                    // localFonts: ['Action+Man', 'Bauer', 'Bubble'],
                    // googleFonts: ['Piedra', 'Questrial', 'Ribeye'],
                    // localFontsUrl: 'fonts/' // End with a slash!
                 })
                 .on('change', function() {
                    applyFont(this.value, $input);
                 });
            });

        }

        /**
          * Call Functions
          */
        WpteFormSliderINT();
        Wpte_settings_main_tabs();
        Wpte_section_admin_accordion();
        Wpte_inner_accordion();
        Wpte_Product_layout_responsive_control();
        wpte_product_dimention();
        Wpte_selector_control();
        Wpte_product_minicolor_control();

        // Dynamically update the iframe background color when color picker changes
        $("#wpte-preview-bg-color").on("change", function (e) {
            var $input = $(this).val();
            var iframe = document.getElementById('wpte-preview-iframe');
            if (iframe && iframe.contentDocument) {
                $(iframe.contentDocument.body).css('background-color', $input);
            }
        });

        Wpte_product_gradient_color_control();
        Wpte_popover_control();
        Wpte_product_choose();
        Wpte_single_page_shortcode();
        Wpte_product_icons();
        Wpte_product_text_render();
        Wpte_product_cart_icon();
        Wpte_product_layout_condition();
        Wpte_product_layout_switcher();
        Wpte_control_tabs();
        Wpte_font_family();

        function Wpte_sync_device_toggle(device){
            var $group = $('.wpte-header-devices .wpte-device-btn');
            $group.removeClass('active');
            $group.filter('[data-device="' + device + '"]').addClass('active');
        }

        $(document.body).on('click', '.wpte-device-btn', function(){
            var device = $(this).data('device');

            $('#wpte-editor-update-form').addClass('wpte-responsive-switchers-open');
            Wpte_sync_device_toggle(device);
            $('#wpte-editor-update-form .wpte-form-responsive-switcher-' + device).trigger('click');

            // Trigger preview device change
            if (window.PreviewController) {
                window.PreviewController.switchDevice(device);
            } else {
                console.error('PreviewController not found!');
            }
        });

        $(document.body).on('click', '.wpte-form-responsive-switcher-desktop, .wpte-form-responsive-switcher-tablet, .wpte-form-responsive-switcher-mobile', function(){
            var device = $(this).hasClass('wpte-form-responsive-switcher-desktop') ? 'desktop' : ($(this).hasClass('wpte-form-responsive-switcher-tablet') ? 'tablet' : 'mobile');
            Wpte_sync_device_toggle(device);
        });

        function Wpte_copy_shortcode(){
            $(document.body).on('click', '.wpte-copy-shortcode', function(e){
                var $btn = $(this);
                var $pill = $(this).closest('.wpte-shortcode-inline').find('.wpte-shortcode-pill');
                // The preview header's copy button also carries this class and is handled by
                // the .wpte-copy-btn handler above; without a pill this one would copy an empty text over it.
                if ( ! $pill.length ) {
                    return;
                }
                e.preventDefault();
                var text = $pill.attr('data-shortcode') || $pill.text().trim();
                text = text.replace(/\\"/g, '"');
                if (!/id\s*=\s*"/.test(text)) {
                    text = text.replace(/id=(["']?)([^\]"']+)(["']?)/, 'id="$2"');
                }
                var copied = false;
                var orig = $btn.html();
                var checkSVG = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"></path></svg>';
                function showCopied(){ $btn.html(checkSVG); setTimeout(function(){ $btn.html(orig); }, 3000); }
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(function(){
                        copied = true;
                        showCopied();
                    }).catch(function(){
                        var $temp = $('<textarea>');
                        $('body').append($temp);
                        $temp.val(text).select();
                        copied = document.execCommand('copy');
                        $temp.remove();
                        if (copied) { showCopied(); }
                    });
                } else {
                    var $temp = $('<textarea>');
                    $('body').append($temp);
                    $temp.val(text).select();
                    copied = document.execCommand('copy');
                    $temp.remove();
                    if (copied) { showCopied(); }
                }
            });
        }
        Wpte_copy_shortcode();

    });
})(jQuery);
