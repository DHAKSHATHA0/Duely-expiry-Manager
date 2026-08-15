from main import normalize_google_auth_mode, build_google_auth_url


def test_google_auth_mode_defaults_to_login():
    assert normalize_google_auth_mode(None) == "login"
    assert normalize_google_auth_mode("login") == "login"
    assert normalize_google_auth_mode("signup") == "signup"


def test_google_auth_url_includes_mode_state():
    url = build_google_auth_url("signup")
    assert "state=signup" in url
