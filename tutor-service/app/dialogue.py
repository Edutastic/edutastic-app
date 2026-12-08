"""Scripted tutor lines per situation and age profile (Design document, section 7).

Every line must pass app.safety.check for its profile; tests enforce this.
{name} is the child's first name.
"""
from __future__ import annotations

from .models import AgeProfile as A

P45, P68, P910, P1112 = A.AGE_4_5, A.AGE_6_8, A.AGE_9_10, A.AGE_11_12

LINES = {
    "greeting": {
        P45: "Hi {name}! Let's count!",
        P68: "Hi {name}! Ready to play with numbers?",
        P910: "Hey {name}! Ready to try something new?",
        P1112: "Welcome back, {name}. Today we continue with your next math topic.",
    },
    "diagnostic_start": {
        P45: "Let's play a counting game!",
        P68: "Let's play a number game! There are no tests, just fun.",
        P910: "Let's see what you already know. Just try your best, and don't worry about mistakes.",
        P1112: "Let's start with a short warm-up to find your level. There is no score, so just do your best.",
    },
    "encourage": {
        P45: "Oops! Let's look again.",
        P68: "Good try! Have another look.",
        P910: "Not quite, but you're close. Try once more.",
        P1112: "Not quite. Check your steps and try again.",
    },
    "hint_offer": {
        P45: "Need help? Tap the light bulb!",
        P68: "Want a little help? Tap the bulb.",
        P910: "Stuck? A hint can point you the right way.",
        P1112: "A hint is available if you want one.",
    },
    "explain_generic": {
        P45: "Yes! Great job!",
        P68: "Yes! That's right!",
        P910: "Right! Nice work!",
        P1112: "Correct. Well done.",
    },
    "guess_followup": {
        P45: "One more try?",
        P68: "Let's try one more like it.",
        P910: "Let's check with one more.",
        P1112: "Let's confirm with a similar problem.",
    },
    "lesson_end": {
        P45: "Great job! You earned a star!",
        P68: "Super work! You earned stars today!",
        P910: "Nice work! Your skills are getting stronger.",
        P1112: "Session complete. Your progress is saved.",
    },
    "return_after_break": {
        P45: "I missed you! Let's count again!",
        P68: "Welcome back! Let's warm up with an easy one.",
        P910: "Welcome back! Quick refresher first, then new stuff.",
        P1112: "It's been a while. A quick review first, then we move on.",
    },
    "off_topic": {
        P45: "Big question! Ask a grown-up. Let's count!",
        P68: "Good question! A grown-up can help. Back to numbers?",
        P910: "I'm only a math helper. A parent or teacher can answer that. Keep going?",
        P1112: "That's outside what I can help with. A teacher or parent is a better source. Back to the lesson?",
    },
    "fallback": {
        P45: "Let's play a counting game!",
        P68: "I'm resting. Let's try a practice set!",
        P910: "I can't chat right now. The practice set is ready.",
        P1112: "The tutor is unavailable. You can continue with the practice set.",
    },
}

# Used when the exercise is not in the content bank.
GENERIC_HINTS = {
    P45: ("Look again.", "Count slowly."),
    P68: ("Read the question again.", "Try it with small steps."),
    P910: ("Break the problem into smaller steps.", "What do you already know about this?"),
    P1112: ("Which operation does the problem ask for?", "Try writing each step on its own line."),
}


def line(key: str, profile: A, name: str = "") -> str:
    return LINES[key][profile].format(name=name)
