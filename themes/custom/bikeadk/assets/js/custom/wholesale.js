jQuery(document).ready(function() {

  /**
   * FIELDSET TOGGLE
   */
  jQuery( '.webform-submission-form fieldset').addClass('collapse');
  jQuery( '.webform-submission-form legend' ).click(function() {
    jQuery( this ).closest( '.webform-submission-form fieldset' ).toggleClass( 'collapse' );
  });

}); // document ready
