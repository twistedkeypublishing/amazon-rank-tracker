from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from webdriver_manager.chrome import ChromeDriverManager
import time

# === SETTINGS ===
ASIN = "B0D1234XYZ"  # Replace with your book's ASIN
KEYWORDS = [
    "kids biography",
    "motivational children's book",
    "inspirational books for kids"
]
AMAZON_DOMAIN = "https://www.amazon.com"

# === SETUP SELENIUM ===
options = Options()
options.add_argument("--headless")  # Run without UI
options.add_argument("--no-sandbox")
options.add_argument("--disable-dev-shm-usage")

driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()), options=options)

# === CHECK KEYWORDS ===
for keyword in KEYWORDS:
    url = f"{AMAZON_DOMAIN}/s?k={keyword.replace(' ', '+')}"
    driver.get(url)
    time.sleep(2)

    results = driver.find_elements(By.CSS_SELECTOR, "div[data-asin]")
    found = False
    for idx, item in enumerate(results, start=1):
        asin = item.get_attribute("data-asin")
        if asin == ASIN:
            print(f"✅ '{keyword}' found at position {idx}")
            found = True
            break
    if not found:
        print(f"❌ '{keyword}' not found on first page")

driver.quit()
print("✅ Done checking all keywords.")
