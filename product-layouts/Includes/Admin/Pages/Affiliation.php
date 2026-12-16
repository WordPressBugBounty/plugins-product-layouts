<?php

namespace WPTE_PRODUCT_LAYOUT\Includes\Admin\Pages;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Brands the Freemius Affiliation page.
 *
 * Same approach as the Account page: Freemius' "/forms/affiliation.php"
 * filter wraps its template with the plugin header, a hero and a
 * "How it works" card, and assets/backend/css/affiliation.css restyles the
 * template inside that wrapper. The SDK is not edited, so its application
 * form and AJAX submit keep working as shipped.
 *
 * @since 1.4.5
 */
class Affiliation {

	/**
	 * Affiliation page slug: the Freemius menu slug plus "-affiliation".
	 */
	const PAGE = 'product-layouts-affiliation';

	/**
	 * Affiliation class constructor
	 *
	 * @since 1.4.5
	 */
	public function __construct() {
		if ( ! function_exists( 'wpl_fs' ) ) {
			return;
		}
		wpl_fs()->add_filter( '/forms/affiliation.php', [ $this, 'wrap' ] );
		add_filter( 'admin_body_class', [ $this, 'body_class' ] );
		// After Freemius adds its Affiliation page.
		add_action( 'admin_menu', [ $this, 'guard' ], PHP_INT_MAX );
		// The application form posts to admin-ajax: the same program as the page it came from.
		add_action( 'admin_init', [ $this, 'program_for_application' ] );
	}

	/**
	 * Every site joins Product Layouts' own affiliate program, never the Oxilab Bundle's. An affiliate brings in people
	 * who have not bought anything yet, and they buy the plugin, so the commission belongs to the plugin's program
	 * (the same rule as Shop Manager).
	 *
	 * Freemius decides this from one setting: with `bundle_id` in fs_dynamic_init it uses only the bundle's program and
	 * never falls back to the plugin's ("we intentionally don't fallback to the main plugin", fetch_affiliate_terms()).
	 * The bundle setting stays for licenses and Payments; for the affiliate page and its application only, the site is
	 * taken out of the bundle context in memory, for that request. Freemius builds the plugin record from the
	 * fs_dynamic_init settings on every request, so the bundle id is back on the next one.
	 *
	 * @since 1.4.7
	 * @return void
	 */
	public static function use_plugin_program() {
		try {
			// Freemius' own bundle context is read from this object (has_bundle_context()); nothing stores it here.
			$plugin = wpl_fs()->get_plugin();
			if ( is_object( $plugin ) ) {
				$plugin->bundle_id = null;
			}
		} catch ( \Throwable $e ) {
			return;
		}
	}

	/**
	 * The affiliate application (Freemius' "submit_affiliate_application" AJAX request) goes to the program the page
	 * showed: Product Layouts' own.
	 *
	 * @since 1.4.7
	 * @return void
	 */
	public function program_for_application() {
		if ( ! wp_doing_ajax() || empty( $_REQUEST['action'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- only compared; Freemius checks its own nonce.
			return;
		}
		try {
			$action = wpl_fs()->get_ajax_action( 'submit_affiliate_application' );
		} catch ( \Throwable $e ) {
			return;
		}
		if ( sanitize_key( wp_unslash( $_REQUEST['action'] ) ) === sanitize_key( $action ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- only compared; Freemius checks its own nonce.
			self::use_plugin_program();
		}
	}

	/**
	 * Never let the Affiliation page break.
	 *
	 * When the program has no terms (closed in Freemius), Freemius' own page reads terms that are not there and stops
	 * with a fatal error (get_formatted_commission() on null in its forms/affiliation.php). Before the page loads, this
	 * moves the page to Product Layouts' own program (use_plugin_program()), checks its terms (the same cached request
	 * Freemius makes) and, if there are none, shows a short message instead.
	 *
	 * @since 1.4.7
	 * @return void
	 */
	public function guard() {
		$hook = get_plugin_page_hook( self::PAGE, 'product-layouts' );
		if ( ! $hook ) {
			return;
		}
		add_action(
			'load-' . $hook,
			function () use ( $hook ) {
				self::use_plugin_program();
				if ( self::program_available() ) {
					return;
				}
				remove_all_actions( $hook );
				add_action( $hook, [ $this, 'unavailable' ] );
			}
		);
	}

	/**
	 * Whether Freemius can show the affiliate program it is set to use right now: Product Layouts' own after
	 * use_plugin_program(), the bundle's otherwise.
	 *
	 * @since 1.4.7
	 * @return bool
	 */
	public static function program_available() {
		try {
			$fs  = wpl_fs();
			$api = \FS_Plugin::is_valid_id( $fs->get_bundle_id() ) ? $fs->get_api_bundle_scope() : $fs->get_api_plugin_scope();
			// The same cached request Freemius makes when it draws the page.
			$terms = $api->get( '/aff.json?type=affiliation', false );
			return is_object( $terms ) && ! isset( $terms->error ) && ! empty( $terms->id );
		} catch ( \Throwable $e ) {
			return false;
		}
	}

	/**
	 * The page while the program is not open: the same header, and a plain message.
	 *
	 * @since 1.4.7
	 * @return void
	 */
	public function unavailable() {
		// The plugin's header menu, same as on the other Product Layouts pages.
		apply_filters( 'wpte_product_layout_admin_menu', true );
		?>
		<div class="wpte-wpl-account wpte-wpl-affiliation">
			<header class="wpte-wpl-acc-hero">
				<img class="wpte-wpl-acc-hero-logo" src="<?php echo esc_url( WPTE_WPL_URL . '/Image/wpl-icon.svg' ); ?>" alt="" width="52" height="52">
				<div class="wpte-wpl-acc-hero-text">
					<h1 class="wpte-wpl-acc-title"><?php esc_html_e( 'Affiliate Program', 'product-layouts' ); ?></h1>
					<p class="wpte-wpl-acc-subtitle"><?php esc_html_e( 'The affiliate program is not open right now. Please check back soon.', 'product-layouts' ); ?></p>
				</div>
			</header>
			<hr class="wp-header-end">
		</div>
		<?php
	}

	/**
	 * Mark the page so account.css makes the header full width.
	 *
	 * @param string $classes Admin body classes.
	 * @return string
	 */
	public function body_class( $classes ) {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended
		if ( isset( $_GET['page'] ) && self::PAGE === $_GET['page'] ) {
			$classes .= ' wpte-wpl-account-page wpte-wpl-affiliation-page';
		}
		return $classes;
	}

	/**
	 * Wrap the Freemius affiliation template.
	 *
	 * @param string $html Rendered Freemius template.
	 * @return string
	 */
	public function wrap( $html ) {
		$fs        = wpl_fs();
		$terms     = $fs->get_affiliate_terms();
		$affiliate = $fs->get_affiliate();

		// Freemius formats it, e.g. "30%" or "$20".
		$commission = is_object( $terms ) ? $terms->get_formatted_commission() : '';
		$is_active  = is_object( $affiliate ) && $affiliate->is_active();

		ob_start();
		// The plugin's header menu, same as on the other Product Layouts pages.
		apply_filters( 'wpte_product_layout_admin_menu', true );
		?>
		<div class="wpte-wpl-account wpte-wpl-affiliation">
			<header class="wpte-wpl-acc-hero">
				<img class="wpte-wpl-acc-hero-logo" src="<?php echo esc_url( WPTE_WPL_URL . '/Image/wpl-icon.svg' ); ?>" alt="" width="52" height="52">
				<div class="wpte-wpl-acc-hero-text">
					<h1 class="wpte-wpl-acc-title"><?php esc_html_e( 'Affiliate Program', 'product-layouts' ); ?></h1>
					<p class="wpte-wpl-acc-subtitle">
						<?php
						if ( '' !== $commission ) {
							/* translators: %s: commission, e.g. 30% */
							echo esc_html( sprintf( __( 'Recommend Product Layouts and earn %s commission on every sale you refer.', 'product-layouts' ), $commission ) );
						} else {
							esc_html_e( 'Recommend Product Layouts and earn a commission on every sale you refer.', 'product-layouts' );
						}
						?>
					</p>
				</div>
				<?php if ( '' !== $commission ) : ?>
					<div class="wpte-wpl-aff-rate">
						<span class="wpte-wpl-aff-rate-value"><?php echo esc_html( $commission ); ?></span>
						<span class="wpte-wpl-aff-rate-label"><?php esc_html_e( 'commission', 'product-layouts' ); ?></span>
					</div>
				<?php endif; ?>
			</header>
			<hr class="wp-header-end">
			<div class="wpte-wpl-aff-layout">
				<div class="wpte-wpl-aff-main">
		<?php
		$before = ob_get_clean();

		ob_start();
		?>
				</div>
				<aside class="wpte-wpl-aff-aside">
					<div class="wpte-wpl-aff-card">
						<h2 class="wpte-wpl-aff-card-title"><?php esc_html_e( 'How it works', 'product-layouts' ); ?></h2>
						<ol class="wpte-wpl-aff-steps">
							<li>
								<strong><?php esc_html_e( 'Apply', 'product-layouts' ); ?></strong>
								<span><?php esc_html_e( 'Fill in the short application form and accept the program terms.', 'product-layouts' ); ?></span>
							</li>
							<li>
								<strong><?php esc_html_e( 'Get approved', 'product-layouts' ); ?></strong>
								<span><?php esc_html_e( 'We review every application and reply within 14 days.', 'product-layouts' ); ?></span>
							</li>
							<li>
								<strong><?php esc_html_e( 'Share and earn', 'product-layouts' ); ?></strong>
								<span><?php esc_html_e( 'Get your referral link from the affiliate area. Commissions are paid monthly in USD via PayPal.', 'product-layouts' ); ?></span>
							</li>
						</ol>
						<?php if ( $is_active ) : ?>
							<a class="wpte-wpl-acc-btn is-primary" href="https://users.freemius.com/login" target="_blank" rel="noopener">
								<span class="dashicons dashicons-external" aria-hidden="true"></span><?php esc_html_e( 'Open affiliate area', 'product-layouts' ); ?>
							</a>
						<?php endif; ?>
					</div>
				</aside>
			</div>
		</div>
		<?php
		return $before . $html . ob_get_clean();
	}
}
