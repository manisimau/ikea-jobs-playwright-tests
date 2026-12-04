import { test, expect } from '../../src/fixtures/testFixtures';
import { generateUniqueEmail } from '../../src/utils/emailGenerator';
import { TEST_DATA } from '../../src/constants/testData';

test.describe('Scenario 2: Subscribe for a Job form verification', () => {
  test('should fill job alert subscription form with valid data', async ({
    homePage,
    jobsPage,
  }) => {
    // Generate unique email for this test run
    const uniqueEmail = generateUniqueEmail();

    // Step 1: Navigate to IKEA home page
    await homePage.navigate();

    // Step 2: Click on Jobs tab
    await homePage.clickJobsTab();

    // Step 3: Click on 'Explore available jobs'
    await jobsPage.clickExploreJobsButton();

    // Step 4: Input email in the subscription field
    await jobsPage.subscribeWithEmail(uniqueEmail);

    // Step 5: Select category
    await jobsPage.selectCategory(TEST_DATA.category);

    // Step 6: Input location and choose it from the typeahead dropdown
    await jobsPage.enterLocation(TEST_DATA.location);

    await expect(
      jobsPage.emailInput.getLocator(),
      `Email field should contain "${uniqueEmail}"`
    ).toHaveValue(uniqueEmail);
    await expect(
      jobsPage.categorySelect.getLocator().locator('option:checked'),
      `Category should be "${TEST_DATA.category}"`
    ).toContainText(TEST_DATA.category);
    await expect(
      jobsPage.locationInput.getLocator(),
      `Location field should contain "${TEST_DATA.expectedLocation}"`
    ).toHaveValue(TEST_DATA.expectedLocation);
  });
});
