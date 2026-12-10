
/*---------------------------------------------------------------*/
/*-- Global DOC READY -------------------------------------------*/
/*---------------------------------------------------------------*/
(function($){
  "use strict";
  $(document).ready(function(){

    /* Sticky Navigation
    -------------------------------------------------------------------*/
    $(window).scroll(function(){
      var windowWidth = $(window).width();

      if ($(window).scrollTop() > 800 && windowWidth > 1184){
        $('.navigation').addClass("sticky");
        $('.logo-wrap').addClass("shrink");

      } else {
        $('.navigation').removeClass("sticky");
        $('.logo-wrap').removeClass("shrink");
      }

      if ($(window).scrollTop() > 900 && windowWidth > 1184){
        $('.navigation').addClass("offset");
      } else {
        $('.navigation').removeClass("offset");
      }

      if ($(window).scrollTop() > 1000 && windowWidth > 1184){
        $('.navigation').addClass("scrolling");
      } else {
        $('.navigation').removeClass("scrolling");
      }

    });



    /* Sticky Navigation
    -------------------------------------------------------------------*/
    $(function(){
      $("dt.clickable").click(function(e){
        // Figure out road vs mtn
        if (e.target.parentElement.classList != null) {
          if (e.target.parentElement.classList.toString().indexOf('road') !== -1) {
            chooseType('road');
            // clear the checkboxes
            jQuery('input.form-checkbox').prop('checked',false);
          }
          else if (e.target.parentElement.classList.toString().indexOf('gravel') !== -1) {
            chooseType('mountain');
            // clear the checkboxes
            jQuery('input.form-checkbox').prop('checked',false);
          }
        }
        $(this).toggleClass("open");
        $(this).removeClass("hide");

        if($(this).hasClass("open"))
          $("dt").not(this).removeClass("open");
          $("dt").not(this).addClass("hide");
      })
    })

    $(function(){
      $(".switch__ride--road").click(function(){

        $(".ride--road").addClass("hide");
        $(".ride--road").removeClass("open");

        $(".ride--gravel").removeClass("hide");
        $(".ride--gravel").addClass("open");
        chooseType('mountain');
        // clear the checkboxes
        jQuery('input.form-checkbox').prop('checked',false);
      })
    })


    $(function(){
      $(".switch__ride--gravel").click(function(){

        $(".ride--gravel").addClass("hide");
        $(".ride--gravel").removeClass("open");

        $(".ride--road").removeClass("hide");
        $(".ride--road").addClass("open");
        chooseType('road');
        // clear the checkboxes
        jQuery('input.form-checkbox').prop('checked',false);
      })
    })


    /* ADW Menu
    -------------------------------------------------------------------*/
    closeMobileMenu($('.mobileBtnWrapper a.mainMenuToggle'), "nav#mainMenu");

      // Bind the mobile main nav toggle click.
      $('.mobileBtnWrapper__icon').on('click', function(event) {
        // Force the toggle to finish.
        $('nav#mainMenu').stop(true, true);
        if ($(event.currentTarget).hasClass('open')) {
          closeMobileMenu(event.currentTarget, "nav#mainMenu");
        }
        else {
          openMobileMenu(event.currentTarget, "nav#mainMenu");
        }
      });

      //Allow non-touch devices to get the hover on rollover for nav tree
      $('.no-touchevents nav#mainMenu .tierMenu').mouseenter(openChildHover).mouseleave(openChildHover);

    });

    function openMobileMenu(element, selector) {
      $(selector).slideDown(200, 'easeInSine');
      $(element).addClass('open');
    }

    function closeMobileMenu(element, selector) {
      $(selector).slideUp(200, 'easeOutSine');
      $(element).removeClass('open');
    }

    function openChildClick(event) {
      var $parent = $(event.currentTarget).parent(),
          $targetUl = $parent.find('>ul');

      $targetUl.stop(true, true);
      if ($parent.hasClass('over')) {
        $parent.removeClass('over');
        $targetUl.slideUp(200);
        return;
      }

      $parent.siblings('li.over').each(function(index, element) {
        $(element).find('> ul').slideUp(200);
        $(element).removeClass('over');
      });

      $parent.addClass('over');
      $targetUl.slideDown(200);
    }

    //Click to open nav tree
    $('nav.menuContainer .openChild').on('click', openChildClick);

    // Track current width
    var width = $(window).width();
    $(window).resize(function() {
      width = $(window).width();
    });


    function openChildHover(event) {
      if (width > 1184) {
        var $parenthover = $(event.currentTarget),
            $targetUlhover = $parenthover.find('>ul');

        $targetUlhover.stop(true, true);
        if ($parenthover.hasClass('over')) {
          $parenthover.removeClass('over');
          $targetUlhover.slideUp(200);
          return;
        }

        $parenthover.siblings('li.over').each(function(index, element) {
          $(element).find('> ul').slideUp(200);
          $(element).removeClass('over');
        });

        $parenthover.addClass('over');
        $targetUlhover.slideDown(200);
      }
    }

  // Search Box
  $(".searchPanel_open").click(function() {
    $("#searchFormModulePanel").fadeIn(1000, function(){
      var searchForm = document.getElementById('edit-search-block-form--2');
      if (searchForm !== null) {
        searchForm.click();
      }
    });
  });

  jQuery(".searchPanel_close").click(function() {
    jQuery("#searchFormModulePanel").fadeOut("fast");
  });

})(jQuery);


//Tabs
window.addEventListener("load", function() {
	// store tabs variable
	var myTabs = document.querySelectorAll(".tab__nav > li a");
  function myTabClicks(tabClickEvent) {
		for (var i = 0; i < myTabs.length; i++) {
			myTabs[i].classList.remove("active");
		}
		var clickedTab = tabClickEvent.currentTarget;
		clickedTab.classList.add("active");
		tabClickEvent.preventDefault();
		var myContentPanes = document.querySelectorAll(".tab__content");
		for (i = 0; i < myContentPanes.length; i++) {
			myContentPanes[i].classList.remove("active");
		}
		var anchorReference = tabClickEvent.target;
		var activePaneId = anchorReference.getAttribute("href");
		var activePane = document.querySelector(activePaneId);
		activePane.classList.add("active");
	}
	for (i = 0; i < myTabs.length; i++) {
		myTabs[i].addEventListener("click", myTabClicks)
	}
});


//FAQ
const toggles = document.querySelectorAll('.faq-toggle');

toggles.forEach(toggle => {
  toggle.addEventListener('click', () => {
    toggle.parentNode.classList.toggle('active');
  });
});

//Aria assignments
document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  var menuItems = document.querySelectorAll('.openChild');

  var myFunc = function(){
    if (this.parentNode.classList.contains('over')) {
        this.setAttribute('aria-expanded', "true");
        this.querySelector('.accessibility-hidden').innerText = 'hide submenu';
    } else {
        this.querySelector('.accessibility-hidden').innerText = 'show submenu';
        this.setAttribute('aria-expanded', "false");
    }
  };

  for (var z = 0; z < menuItems.length; z++) {
    var el = menuItems[z];
    el.addEventListener('click', myFunc);
    el.addEventListener('mouseenter', myFunc);
    el.addEventListener('mouseleave', myFunc);
  }
});
