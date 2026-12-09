/*
 * Browser side mirror of app/Support/Urdu.php.
 *
 * The on-screen paper preview is built entirely from JavaScript template
 * strings, so the same Urdu rules are applied here. Every lookup is
 * case-insensitive.
 */
(function (global) {
    'use strict';

    var DIGITS = {
        '0': '۰',
        '1': '۱',
        '2': '۲',
        '3': '۳',
        '4': '۴',
        '5': '۵',
        '6': '۶',
        '7': '۷',
        '8': '۸',
        '9': '۹'
    };

    var OPTION_LABELS = {
        'A': 'ا',
        'B': 'ب',
        'C': 'ج',
        'D': 'د'
    };

    var SECTION_TITLES = {
        'MCQ': 'حصہ اول – درج ذیل میں سے درست جواب کا انتخاب کریں',
        'RRQ': 'حصہ دوم – مختصر جوابات کے سوالات',
        'ERQ': 'حصہ ج – تفصیلی جوابی سوالات'
    };

    var URDU_SUBJECT_NAMES = ['urdu'];

    var URDU_FIELDS = [
        'item_description',
        'stimulus',
        'option_a',
        'option_b',
        'option_c',
        'option_d',
        'possible_answers',
        'marking_hints',
        'rubric'
    ];

    function isString(value) {
        return typeof value === 'string' || value instanceof String;
    }

    var Urdu = {
        /**
         * True when the text contains Arabic-script characters.
         */
        hasArabic: function (text) {
            if (!isString(text) || text === '') {
                return false;
            }

            return /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/.test(text);
        },

        /**
         * Convert Latin digits to Urdu-Indic digits.
         */
        digits: function (value) {
            if (value === null || value === undefined || value === '') {
                return '';
            }

            return String(value).replace(/[0-9]/g, function (d) {
                return DIGITS[d];
            });
        },

        /**
         * Convert an option letter (A/B/C/D, any casing) to its Urdu label.
         */
        optionLabel: function (letter) {
            if (!isString(letter)) {
                return '';
            }

            var key = letter.trim().toUpperCase();

            return OPTION_LABELS[key] || key;
        },

        /**
         * Normalise an item type to MCQ / RRQ / ERQ.
         */
        itemType: function (type) {
            if (!isString(type)) {
                return '';
            }

            return type.trim().toUpperCase();
        },

        /**
         * True when the option type denotes image options.
         */
        isImageOption: function (type) {
            return isString(type) && type.trim().toLowerCase() === 'image';
        },

        /**
         * Section heading for an item type.
         */
        sectionTitle: function (type) {
            return SECTION_TITLES[Urdu.itemType(type)] || '';
        },

        /**
         * True when the subject is the Urdu subject.
         */
        isUrduSubject: function (subject) {
            if (!isString(subject) || subject.trim() === '') {
                return false;
            }

            return URDU_SUBJECT_NAMES.indexOf(subject.trim().toLowerCase()) !== -1;
        },

        /**
         * True when the paper should be rendered as an Urdu paper.
         */
        isUrduPaper: function (items, subject) {
            if (Urdu.isUrduSubject(subject)) {
                return true;
            }

            items = items || [];

            for (var i = 0; i < items.length; i++) {
                var item = items[i] || {};

                for (var f = 0; f < URDU_FIELDS.length; f++) {
                    if (Urdu.hasArabic(item[URDU_FIELDS[f]])) {
                        return true;
                    }
                }
            }

            return false;
        }
    };

    global.Urdu = Urdu;
})(window);
