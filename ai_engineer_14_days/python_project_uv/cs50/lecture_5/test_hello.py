from hello import hello


def test_default():
    assert hello() == "Hello, World"


def test_argument():
    assert hello("Subash") == "Hello, Subash"


def test_arguments():
    for name in ["Alice", "Bob", "Cale"]:
        assert hello(name) == f"Hello, {name}"
