import { test, expect } from '../../src/fixtures/testFixtures';
import { JOBS_SEARCH_PARAMS } from '../../src/constants/testData';

test.describe('Scenario 3: Search Jobs pagination', () => {
  test('should show the next page of results when clicking Next', async ({
    homePage,
    jobsPage,
  }) => {
    // Step 1: Navigate to IKEA home page
    await homePage.navigate();

    // Step 2: Click on Jobs tab
    await homePage.clickJobsTab();

    // Step 3: Click on 'Explore available jobs'
    await jobsPage.clickExploreJobsButton();

    // Step 4: Search for a job
    const searchKeyword = JOBS_SEARCH_PARAMS.DEFAULT_JOB_TITLE;
    await jobsPage.searchForJob(searchKeyword);

    // Step 6: Verify that the first page of results is displayed and contains job listings
    await expect(jobsPage.jobListItems.first(), `No results for "${searchKeyword}"`).toBeVisible();

    // precondition: "Manager" returns 300+ results, so pagination must exist
    const firstTitleOnPage1 = await jobsPage.jobListItems.first().innerText();
    await jobsPage.clickNextPage();

    await expect(jobsPage.currentPageNumber, 'Page picker did not move to page 2').toHaveValue('2');
    await expect(jobsPage.jobListItems.first(), 'Results did not change after Next').not.toHaveText(
      firstTitleOnPage1,
      { useInnerText: true }
    );
  });
});
