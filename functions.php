<?php
/**
 * Blocksy Child Theme functions.
 *
 * @package Blocksy_Child
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'BLOCKSY_CHILD_VERSION', '1.0.1' );

/**
 * Enqueue child theme stylesheet.
 */
add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style(
		'blocksy-child-style',
		get_stylesheet_uri(),
		[ 'ct-main-styles' ],
		BLOCKSY_CHILD_VERSION
	);
} );
