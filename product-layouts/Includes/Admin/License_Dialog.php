<?php

namespace WPTE_PRODUCT_LAYOUT\Includes\Admin;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * "Change license" opens with the license this site uses selected.
 *
 * Freemius' license dialog (behind Activate license and Change license on the Settings page, and on the Account page)
 * lists the owner's licenses that have activations left, sorted with krsort() on keys such as "100_2098282" and
 * "3_1716955": compared as text, "3_" comes before "100_", so a smaller license can be listed and selected first while
 * a bigger one (an Oxilab Bundle license) is the one active here. Each time the dialog opens (Freemius adds .active
 * and selects the first option), this selects the active license's option instead and fires Freemius' own change
 * handler. Only the license id goes into the page, never its key; nothing is submitted by it. Same fix as Shop Manager.
 *
 * @since 1.4.7
 */
class License_Dialog {

	/**
	 * Pages where Freemius' license dialog can open.
	 */
	const PAGES = [ 'product-layouts-settings', 'product-layouts-account' ];

	/**
	 * License_Dialog class constructor
	 *
	 * @since 1.4.7
	 */
	public function __construct() {
		// After Freemius' dialog (admin_footer, 10).
		add_action( 'admin_footer', [ $this, 'select_current_license' ], 20 );
	}

	/**
	 * Print the small script that selects the active license each time the dialog opens.
	 *
	 * @since 1.4.7
	 * @return void
	 */
	public function select_current_license() {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- only compared, never stored or printed.
		$page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';
		if ( ! in_array( $page, self::PAGES, true ) || ! function_exists( 'wpl_fs' ) ) {
			return;
		}
		try {
			$fs = wpl_fs();
			if ( ! $fs->is_user_admin() ) {
				return;
			}
			$license = $fs->_get_license();
			if ( ! is_object( $license ) || empty( $license->id ) ) {
				return;
			}
			$id = (string) $license->id;
		} catch ( \Throwable $e ) {
			return;
		}
		$script = '(function () {'
			. 'var id = ' . wp_json_encode( $id ) . ';'
			. 'function pick(modal) {'
			. ' var select = modal.querySelector("select.fs-licenses");'
			. ' if (!select) { return; }'
			. ' var option = Array.prototype.find.call(select.options, function (o) { return o.getAttribute("data-id") === id; });'
			. ' if (!option || select.value === option.value) { return; }'
			. ' select.value = option.value;'
			. ' if (window.jQuery) { window.jQuery(select).trigger("change"); }'
			. '}'
			. 'function watch() {'
			. ' document.querySelectorAll(".fs-modal-license-activation").forEach(function (modal) {'
			. '  var open = modal.classList.contains("active");'
			. '  new MutationObserver(function () {'
			. '   var now = modal.classList.contains("active");'
			. '   if (now && !open) { setTimeout(function () { pick(modal); }, 0); }'
			. '   open = now;'
			. '  }).observe(modal, { attributes: true, attributeFilter: ["class"] });'
			. ' });'
			. '}'
			. 'if (window.jQuery) { window.jQuery(function () { setTimeout(watch, 0); }); }'
			. '})();';
		wp_print_inline_script_tag( $script, [ 'id' => 'wpte-wpl-current-license' ] );
	}
}
