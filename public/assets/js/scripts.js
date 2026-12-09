(function($) {
	"use strict";
	
	//cover images
	$( ".cover-image").each(function() {
		  var attr = $(this).attr('data-image-src');
		
		  if (typeof attr !== typeof undefined && attr !== false) {
			  $(this).css('background', 'url('+attr+') center center');
		  }
	});
	
	//cover image2
	$( ".cover-image2").each(function() {
		  var attr = $(this).attr('data-image-src');
		
		  if (typeof attr !== typeof undefined && attr !== false) {
			  $(this).css('background', 'url('+attr+') center center');
		  }
	});
	
	//PAGE LOADING
	$(window).on("load", function(e) {
		$("#spinner").fadeOut("slow");
	})
	
	// tooltip
	$("[data-toggle='tooltip']").tooltip();

	// popover
	$('[data-toggle="popover"]').popover({
		container: 'body'
	});
	
	if ($('#ms-menu-trigger')[0]) {
			$('body').on('click', '#ms-menu-trigger', function() {
				$('.ms-menu').toggleClass('toggled'); 
			});
		}
	// ______________ BACK TO TOP BUTTON
	$(window).on("scroll", function(e) {
		if ($(this).scrollTop() > 0) {
			$('#back-to-top').fadeIn('slow');
		} else {
			$('#back-to-top').fadeOut('slow');
		}
	});
	$(document).on("click", "#back-to-top", function(e) {
		$("html, body").animate({
			scrollTop: 0
		}, 600);
		return false;
	});
	
	
	/*----SideBar----*/
	var currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
	var $activeSidebarLink = null;

	$(".app-sidebar a[href]").each(function() {
		if (this.getAttribute("data-toggle") === "slide" || this.getAttribute("href") === "#") {
			return;
		}

		var linkPath;
		try {
			linkPath = new URL(this.href, window.location.origin).pathname.replace(/\/+$/, "") || "/";
		} catch (error) {
			return;
		}

		if (linkPath === currentPath) {
			$activeSidebarLink = $(this);
			return false;
		}
	});

	if ($activeSidebarLink && $activeSidebarLink.length) {
		$activeSidebarLink.addClass("active").closest("li").addClass("active");

		var $activeGroup = $activeSidebarLink.closest(".slide");
		if ($activeGroup.length) {
			$activeGroup.addClass("is-expanded open");
			$activeGroup.children(".side-menu__item").addClass("active").attr("aria-expanded", "true");
			$activeGroup.children(".slide-menu").show();
		}
	}

	$(document).on("click", ".app-sidebar .slide > a[data-toggle='slide']", function(e) {
		e.preventDefault();
		var $parent = $(this).closest(".slide");
		var $submenu = $parent.children(".slide-menu");
		var willOpen = !$parent.hasClass("is-expanded");

		$(".app-sidebar .slide.is-expanded").not($parent).each(function() {
			$(this).removeClass("is-expanded open")
				.children(".side-menu__item").removeClass("active").attr("aria-expanded", "false");
			$(this).children(".slide-menu").stop(true, true).slideUp(200);
		});

		$parent.toggleClass("is-expanded open", willOpen);
		$(this).toggleClass("active", willOpen).attr("aria-expanded", willOpen ? "true" : "false");
		$submenu.stop(true, true)[willOpen ? "slideDown" : "slideUp"](200);
	});
	
    /*----SideBar----*/
    $(document).on('click', "[data-toggle='sidebar']", function(e) {
        e.preventDefault();
        $("body.app").toggleClass("sidenav-toggled");
        if ($("body.app").hasClass("sidenav-toggled")) {
            $(".app-sidebar__overlay").show();
        } else {
            $(".app-sidebar__overlay").hide();
        }
    });
    $(document).on('click', ".app-sidebar__overlay", function() {
        $("body.app").removeClass("sidenav-toggled");
        $(this).hide();
    });

	/*----FullScreen----*/
	$(document).on("click","#fullscreen-button", function toggleFullScreen() {
         $('html').addClass('fullscreenie');
		if ((document.fullScreenElement !== undefined && document.fullScreenElement === null) || (document.msFullscreenElement !== undefined && document.msFullscreenElement === null) || (document.mozFullScreen !== undefined && !document.mozFullScreen) || (document.webkitIsFullScreen !== undefined && !document.webkitIsFullScreen)) {
			if (document.documentElement.requestFullScreen) {
			  document.documentElement.requestFullScreen();
			} else if (document.documentElement.mozRequestFullScreen) {
			  document.documentElement.mozRequestFullScreen();
			} else if (document.documentElement.webkitRequestFullScreen) {
			  document.documentElement.webkitRequestFullScreen(Element.ALLOW_KEYBOARD_INPUT);
			} else if (document.documentElement.msRequestFullscreen) {
			  document.documentElement.msRequestFullscreen();
			}
		} else {
            $('html').removeClass('fullscreenie');
			if (document.cancelFullScreen) {
			  document.cancelFullScreen();
			} else if (document.mozCancelFullScreen) {
			  document.mozCancelFullScreen();
			} else if (document.webkitCancelFullScreen) {
			  document.webkitCancelFullScreen();
			} else if (document.msExitFullscreen) {
			  document.msExitFullscreen();
			}
		}
	})

	/*----GlobalSearch----*/
	$(document).on("click", "[data-toggle='search']", function(e) {
		var body = $("body");

		if(body.hasClass('search-gone')) {
			body.addClass('search-gone');
			body.removeClass('search-show');
		}else{
			body.removeClass('search-gone');
			body.addClass('search-show');
		}
	});
	var toggleSidebar = function() {
		var w = $(window);
		if(w.outerWidth() <= 1024) {
			$("body").addClass("sidebar-gone");
			$(document).off("click", "body").on("click", "body", function(e) {
				if($(e.target).hasClass('sidebar-show') || $(e.target).hasClass('search-show')) {
					$("body").removeClass("sidebar-show");
					$("body").addClass("sidebar-gone");
					$("body").removeClass("search-show");
				}
			});
		}else{
			$("body").removeClass("sidebar-gone");
		}
	}
	toggleSidebar();
	$(window).resize(toggleSidebar);
		
	/*----CollapseableLeftMenu----*/
	$("[data-collapse]").each(function() {
		var me = $(this),
				target = me.data('collapse');

		me.click(function() {
			$(target).collapse('toggle');
			$(target).on('shown.bs.collapse', function() {
				me.html('<i class="ion ion-minus"></i>');
			});
			$(target).on('hidden.bs.collapse', function() {
				me.html('<i class="ion ion-plus"></i>');
			});
			return false;
		});
	});
	
	/*----Alerts----*/
	$(".alert-dismissible").each(function() {
		var me = $(this);

		me.find('.close').on("click", function(e) {
			me.alert('close');
		});
	});
	
	//horizontalmenu
	$("a[data-theme]").on("click", function(e) {
		$("head link#theme").attr("href", $(this).data("theme"));
		$(this).toggleClass('active').siblings().removeClass('active');
	});
	$("a[data-effect]").on("click", function(e) {
		$("head link#effect").attr("href", $(this).data("effect"));
		$(this).toggleClass('active').siblings().removeClass('active');
	});
	
	//Popup-chat
	$("#addClass").on("click", function (e) {
		$('#qnimate').addClass('popup-box-on');
	});

	$("#removeClass").on("click", function (e) {
		$('#qnimate').removeClass('popup-box-on');
	});
	
	
})(jQuery);

