<?php

namespace WPTE_PRODUCT_LAYOUT\Layouts\Caption\Backend;

use WPTE_PRODUCT_LAYOUT\Layouts\Caption\Layout;
use WPTE_PRODUCT_LAYOUT\Includes\Controls;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Layout2
 */
class Layout2 extends Layout {
	/**
	 * Method register_controls
	 *
	 * @return void
	 */
	public function register_layout() {

		// Start Genetal Tabs.
		$this->start_section_tabs(
			'wpte-caption-section-layout-2-tabs',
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
			'wpte_product_layout_caption_style_2_effect',
			$this->style, [
				'label'   => __( 'Effects Direction', 'product-layouts' ),
				'type'    => Controls::SELECT,
				'loader'  => true,
				// 'multiple' => true,
				'default' => 'horizontal',
				'options' => [
					'rotate-left'       => __( 'Block Rotate Left', 'product-layouts' ),
					'rotate-right'      => __( 'Block Rotate Right', 'product-layouts' ),
					'rotate-in-left'    => __( 'Block Rotate In Left', 'product-layouts' ),
					'rotate-in-right'   => __( 'Block Rotate In Right', 'product-layouts' ),
					'in'                => __( 'Block In', 'product-layouts' ),
					'out'               => __( 'Block Out', 'product-layouts' ),
					'float-up'          => __( 'Block Float Up', 'product-layouts' ),
					'float-down'        => __( 'Block Float Down', 'product-layouts' ),
					'float-left'        => __( 'Block Float Left', 'product-layouts' ),
					'float-right'       => __( 'Block Float Right', 'product-layouts' ),
					'zoom-top-left'     => __( 'Block Zoom Top Left', 'product-layouts' ),
					'zoom-top-right'    => __( 'Block Zoom Top Right', 'product-layouts' ),
					'zoom-bottom-left'  => __( 'Block Zoom Bottom Left', 'product-layouts' ),
					'zoom-bottom-right' => __( 'Block Zoom Bottom Right', 'product-layouts' ),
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
			'wpte-caption-section-layout2-style-tabs',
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
