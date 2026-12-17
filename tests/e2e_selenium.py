"""
Automated End-to-End Test Suite using Selenium WebDriver (Task 7).
Tests PulseCore Gym Membership Management System across positive and negative flows.

Usage:
  1. Start Vite dev/preview server: npm run dev (http://localhost:5173)
  2. Run tests (headless by default, pass --headed to watch Chrome live):
     .venv/Scripts/python.exe tests/e2e_selenium.py
     .venv/Scripts/python.exe tests/e2e_selenium.py --headed
"""

import sys
import time
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select, WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


BASE_URL = "http://localhost:5173"


def create_driver(headed: bool = False) -> webdriver.Chrome:
    options = Options()
    if not headed:
        options.add_argument("--headless=new")
    options.add_argument("--window-size=1440,960")
    options.add_argument("--disable-gpu")
    options.add_argument("--no-sandbox")
    return webdriver.Chrome(options=options)


def scroll_into_view(driver: webdriver.Chrome, element) -> None:
    driver.execute_script(
        "arguments[0].scrollIntoView({block: 'center', behavior: 'instant'});",
        element,
    )
    time.sleep(0.55)


def test_1_positive_register_and_fee_calculation(driver: webdriver.Chrome) -> None:
    """Positive Test 1: Register a new member with promo code and verify live fee & table row."""
    driver.get(BASE_URL)
    wait = WebDriverWait(driver, 10)

    # Reset demo data for deterministic baseline
    reset_btn = wait.until(EC.element_to_be_clickable((By.CSS_SELECTOR, "[data-testid='reset-demo-btn']")))
    reset_btn.click()
    time.sleep(0.3)

    # Fill registration form
    full_name = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "[data-testid='input-fullname']")))
    scroll_into_view(driver, full_name)
    full_name.clear()
    full_name.send_keys("Hamza Mansoor")

    driver.find_element(By.CSS_SELECTOR, "[data-testid='input-email']").send_keys("hamza.mansoor@samplemail.edu")
    driver.find_element(By.CSS_SELECTOR, "[data-testid='input-phone']").send_keys("0300-1122334")

    age_input = driver.find_element(By.CSS_SELECTOR, "[data-testid='input-age']")
    age_input.clear()
    age_input.send_keys("25")

    Select(driver.find_element(By.CSS_SELECTOR, "[data-testid='select-plan']")).select_by_value("elite")

    dur_input = driver.find_element(By.CSS_SELECTOR, "[data-testid='input-duration']")
    dur_input.clear()
    dur_input.send_keys("12")

    driver.find_element(By.CSS_SELECTOR, "[data-testid='input-promo']").send_keys("FIT10")

    # Verify real-time calculated total: $79*12=$948, 15%+10% off=$711, +5% tax=$746.55
    grand_total = wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "[data-testid='calc-grand-total']")))
    assert grand_total.text.strip() == "$746.55", f"Expected $746.55, got {grand_total.text}"

    # Submit registration
    submit_btn = driver.find_element(By.CSS_SELECTOR, "[data-testid='submit-registration']")
    scroll_into_view(driver, submit_btn)
    submit_btn.click()

    # Verify newly registered member appears in directory
    table = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "[data-testid='members-table']")))
    scroll_into_view(driver, table)
    assert "Hamza Mansoor" in table.text, "Newly registered member not found in directory table"
    print("PASS | AT-01 (Positive) | Member registration & real-time fee ($746.55) verified.")


def test_2_negative_invalid_registration_inputs(driver: webdriver.Chrome) -> None:
    """Negative Test 2: Reject invalid name, invalid email, underage (<16), and invalid duration (>24)."""
    driver.get(BASE_URL)
    wait = WebDriverWait(driver, 10)

    full_name = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "[data-testid='input-fullname']")))
    scroll_into_view(driver, full_name)
    full_name.clear()
    full_name.send_keys("12")

    email_input = driver.find_element(By.CSS_SELECTOR, "[data-testid='input-email']")
    email_input.clear()
    email_input.send_keys("not-an-email")

    phone_input = driver.find_element(By.CSS_SELECTOR, "[data-testid='input-phone']")
    phone_input.clear()
    phone_input.send_keys("123")

    age_input = driver.find_element(By.CSS_SELECTOR, "[data-testid='input-age']")
    age_input.clear()
    age_input.send_keys("14")

    dur_input = driver.find_element(By.CSS_SELECTOR, "[data-testid='input-duration']")
    dur_input.clear()
    dur_input.send_keys("30")

    submit_btn = driver.find_element(By.CSS_SELECTOR, "[data-testid='submit-registration']")
    scroll_into_view(driver, submit_btn)
    submit_btn.click()

    err_name = wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "[data-testid='error-fullname']")))
    err_email = driver.find_element(By.CSS_SELECTOR, "[data-testid='error-email']")
    err_age = driver.find_element(By.CSS_SELECTOR, "[data-testid='error-age']")
    err_dur = driver.find_element(By.CSS_SELECTOR, "[data-testid='error-duration']")

    assert "valid full name" in err_name.text.lower()
    assert "valid email" in err_email.text.lower()
    assert "16 and 100" in err_age.text
    assert "1 and 24" in err_dur.text
    print("PASS | AT-02 (Negative) | Invalid registration inputs rejected with inline errors.")


def test_3_negative_expired_member_checkin_blocked(driver: webdriver.Chrome) -> None:
    """Negative Test 3: Expired member (MEM-1003) is blocked from checking in at turnstile."""
    driver.get(BASE_URL)
    wait = WebDriverWait(driver, 10)

    driver.find_element(By.CSS_SELECTOR, "[data-testid='reset-demo-btn']").click()
    time.sleep(0.3)

    nav_occupancy = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "[data-testid='nav-live-occupancy']")))
    before_text = nav_occupancy.text

    turnstile_input = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "[data-testid='turnstile-input']")))
    scroll_into_view(driver, turnstile_input)
    turnstile_input.send_keys("MEM-1003")
    driver.find_element(By.CSS_SELECTOR, "[data-testid='turnstile-submit']").click()

    toast_stack = wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "[data-testid='toast-stack']")))
    assert "EXPIRED" in toast_stack.text, f"Expected EXPIRED warning toast, got: {toast_stack.text}"

    feed = driver.find_element(By.CSS_SELECTOR, "[data-testid='activity-feed']")
    assert "Blocked check-in" in feed.text
    assert nav_occupancy.text == before_text, "Occupancy should not increase for expired check-in"
    print("PASS | AT-03 (Negative) | Expired member (MEM-1003) blocked at turnstile.")


def test_4_positive_expiry_simulation_and_filter(driver: webdriver.Chrome) -> None:
    """Positive Test 4: Simulate +7 days and verify expiring-soon memberships transition to Expired."""
    driver.get(BASE_URL)
    wait = WebDriverWait(driver, 10)

    driver.find_element(By.CSS_SELECTOR, "[data-testid='reset-demo-btn']").click()
    time.sleep(0.3)

    expired_kpi_before = int(driver.find_element(By.CSS_SELECTOR, "[data-testid='kpi-expired-count']").text)
    assert expired_kpi_before == 1, f"Expected 1 expired member initially, got {expired_kpi_before}"

    adv_btn = driver.find_element(By.CSS_SELECTOR, "[data-testid='advance-week-btn']")
    scroll_into_view(driver, adv_btn)
    adv_btn.click()
    time.sleep(0.3)

    expired_kpi_after = int(driver.find_element(By.CSS_SELECTOR, "[data-testid='kpi-expired-count']").text)
    assert expired_kpi_after == 3, f"Expected 3 expired members after +7 days, got {expired_kpi_after}"

    expired_tab = driver.find_element(By.CSS_SELECTOR, "[data-testid='filter-status-expired']")
    scroll_into_view(driver, expired_tab)
    expired_tab.click()

    table_text = driver.find_element(By.CSS_SELECTOR, "[data-testid='members-table']").text
    assert "Bilal Hassan" in table_text and "Hira Naveed" in table_text
    print("PASS | AT-04 (Positive) | +7 Days clock simulation transitioned expiring passes to Expired.")


def main() -> int:
    headed = "--headed" in sys.argv
    driver = create_driver(headed=headed)
    try:
        print("=== Running Selenium WebDriver E2E Tests against", BASE_URL, "===")
        test_1_positive_register_and_fee_calculation(driver)
        test_2_negative_invalid_registration_inputs(driver)
        test_3_negative_expired_member_checkin_blocked(driver)
        test_4_positive_expiry_simulation_and_filter(driver)
        print("\nAll 4 Selenium automated tests PASSED.")
        return 0
    finally:
        driver.quit()


if __name__ == "__main__":
    raise SystemExit(main())
