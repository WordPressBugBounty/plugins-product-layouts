<?php

namespace WPTE_PRODUCT_LAYOUT\Layouts\Caption\Backend;

use WPTE_PRODUCT_LAYOUT\Layouts\Caption\Layout;
use WPTE_PRODUCT_LAYOUT\Includes\Controls;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Layout4
 */
class Layout4 extends Layout {
	/**
	 * Method register_controls
	 *
	 * @return void
	 */
	public function register_layout() {

		// Start Genetal Tabs.
		$this->start_section_tabs(
			'wpte-caption-section-layout-4-tabs',
			[
				'condition' => [
					'general',
				],
			]
		);

		$this->start_controls_section(
			'wpte_product_layout_settings',
			[
				'label'   => __( 'Layouts', 'product-layouts' ),
				'showing' => true,
			]
		);

		$this->wpte_initial_plugin_column();

		$this->add_extra_control(
			'status',
			$this->style,
			[
				'label' => __( 'All Premium', 'product-layouts' ),
				'type'  => Controls::HIDDEN,
				'value' => 'p',
			]
		);

		$this->add_extra_control(
			'wpte_product_layout_effect_heading',
			$this->style,
			[
				'label'     => __( 'Effects', 'product-layouts' ),
				'type'      => Controls::HEADING,
				'css'       => 'padding-top:10px; padding-bottom:10px',
				'separator' => 'before',
			]
		);

		$this->add_control(
			'wpte_product_layout_caption_style_4_effect',
			$this->style, [
				'label'   => __( 'Effects Direction', 'product-layouts' ),
				'type'    => Controls::SELECT,
				'loader'  => true,
				// 'multiple' => true,
				'default' => 'open-horizontal',
				'options' => [
					'reveal'              => __( 'Border Reveal', 'product-layouts' ),
					'reveal-vertical'     => __( 'Border Reveal Vertical', 'product-layouts' ),
					'reveal-horizontal'   => __( 'Border Reveal Horizontal', 'product-layouts' ),
					'reveal-corners-1'    => __( 'Border Reveal Corners One', 'product-layouts' ),
					'reveal-corners-2'    => __( 'Border Reveal Corners Two', 'product-layouts' ),
					'reveal-top-left'     => __( 'Border Reveal Top Left', 'product-layouts' ),
					'reveal-top-right'    => __( 'Border Reveal Top Right', 'product-layouts' ),
					'reveal-bottom-left'  => __( 'Border Reveal Bottom Left', 'product-layouts' ),
					'reveal-bottom-right' => __( 'Border Reveal Bottom Right', 'product-layouts' ),
					'reveal-cc-1'         => __( 'Border Reveal CC One', 'product-layouts' ),
					'reveal-ccc-1'        => __( 'Border Reveal CCC One', 'product-layouts' ),
					'reveal-cc-2'         => __( 'Border Reveal CC Two', 'product-layouts' ),
					'reveal-ccc-2'        => __( 'Border Reveal CCC Two', 'product-layouts' ),
					'reveal-cc-3'         => __( 'Border Reveal CC Three', 'product-layouts' ),
					'reveal-ccc-3'        => __( 'Border Reveal CCC Three', 'product-layouts' ),
				],
			]
		);

		$this->wpte_inital_show_and_hide();

		$this->end_controls_section();

			// Initial Controls from Layout.php
			// ================================================.
			$this->wpte_intial_product_settings();
			// ===========Cart Button=================
			$this->wpte_caption_button();
			// ===========Wishlist Icon=================
			$this->wpte_cation_wishlist();

		$this->end_section_tabs();
		// =============END CART SETTINGS=====================

		/**
		 * =========================================================================
		 * =================================STAET STYLE TAB=========================
		 * =========================================================================
		 */
		$this->start_section_tabs(
			'wpte-caption-section-layout-4-style-tabs',
			[
				'condition' => [
					'style',
				],
			]
		);

		$this->wpte_caption_style_product_body();
		$this->wpte_caption_style_image();
		$this->wpte_caption_style_category();
		$this->wpte_caption_wishlist_icon_style();
		$this->wpte_caption_tooltip_style();
		$this->wpte_caption_style_title();
		$this->wpte_caption_style_description();
		$this->wpte_caption_style_rating();
		$this->wpte_caption_style_price();
		$this->wpte_caption_style_button();
		$this->end_section_tabs();
	}
}
