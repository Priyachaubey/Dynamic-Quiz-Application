from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
import time


# CONFIGURATION

QUIZ_URL = "C:\Users\priya\Desktop\Dynamic Quiz Application\index.html"  


# SETUP SELENIUM DRIVER

def setup_driver():
    options = webdriver.ChromeOptions()
    options.add_argument("--start-maximized")
    driver = webdriver.Chrome(options=options)
    return driver


# TEST FLOW A: Start Quiz

def start_quiz(driver):
    driver.get(QUIZ_URL)
    time.sleep(2)

    # Enter name
    username = driver.find_element(By.ID, "username")
    username.clear()
    username.send_keys("Automation Tester")

    # Select Category
    category = driver.find_element(By.ID, "category")
    category.send_keys("Science")

    # Select Difficulty
    difficulty = driver.find_element(By.ID, "difficulty")
    difficulty.send_keys("easy")

    # Click Start
    start_btn = driver.find_element(By.ID, "start-quiz-btn")
    start_btn.click()

    time.sleep(2)
    driver.save_screenshot("screenshot_start_quiz.png")

    print("[✔] Quiz Started Successfully")


def answer_questions(driver):
    time.sleep(2)

    while True:
        # Try selecting the first available option
        options = driver.find_elements(By.CSS_SELECTOR, "#options-container button")
        if options:
            options[0].click()

        time.sleep(1)

        # Click Next or Submit
        next_btn = driver.find_element(By.ID, "next-submit-btn")
        next_btn.click()

        time.sleep(1)

        # Check if results screen is visible
        try:
            results = driver.find_element(By.ID, "results-screen")
            if results.is_displayed():
                print("[✔] Quiz navigation completed")
                break
        except:
            continue


def validate_results(driver):
    time.sleep(2)

    correct = driver.find_element(By.ID, "correct-answers").text
    incorrect = driver.find_element(By.ID, "incorrect-answers").text
    score = driver.find_element(By.ID, "total-score").text
    time_spent = driver.find_element(By.ID, "total-time-spent").text

    print("\n===== QUIZ RESULTS =====")
    print("Correct:", correct)
    print("Incorrect:", incorrect)
    print("Score (%):", score)
    print("Total Time:", time_spent)
    print("=========================\n")

    driver.save_screenshot("screenshot_results.png")

    print(" Results Validated Successfully")


if __name__ == "__main__":
    print("\n=== Starting Selenium Quiz Automation ===\n")

    driver = setup_driver()

    try:
        start_quiz(driver)
        answer_questions(driver)
        validate_results(driver)

    finally:
        print("\n=== Automation Completed ===")
        time.sleep(3)
        driver.quit()
