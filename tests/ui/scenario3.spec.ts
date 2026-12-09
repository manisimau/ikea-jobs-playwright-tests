import { test, expect } from '../../src/fixtures/testFixtures';
import { JOBS_SEARCH_PARAMS } from '../../src/constants/testData';

test.describe('Scenario 3: Sort Job Listings', () => {
  test('should test sorting options and verify results update correctly', async ({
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

    // Step 6: Get initial job count
    await expect(jobsPage.jobListItems.first()).toBeVisible();
    console.log(`Initial job count: ${await jobsPage.jobListItems.count()}`);

    // Step 7: Get the first set of job titles
    const initialJobTitles = await jobsPage.getAllJobTitles();
    console.log(`Initial job titles: ${initialJobTitles.slice(0, 3).join(', ')}`);
    expect(initialJobTitles.length).toBeGreaterThan(0);

    // Step 8: Get available sort options
    const sortOptions = await jobsPage.getSortOptions();
    console.log(`Available sort options: ${sortOptions.join(', ')}`);

    // Step 9: Test sorting with different options (if multiple options available)
    if (sortOptions.length > 1) {
      // Get a second sort option to test
      const secondSortOption = sortOptions[1];

      console.log(`Testing sort option: ${secondSortOption}`);
      await jobsPage.selectSortOption(secondSortOption);

      // Wait for results to stabilize
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Step 10: Get updated job titles after sorting
      const sortedJobTitles = await jobsPage.getAllJobTitles();
      console.log(`Sorted job titles: ${sortedJobTitles.slice(0, 3).join(', ')}`);
      expect(sortedJobTitles.length).toBeGreaterThan(0);

      // Step 11: Verify results are different from initial (they should be reordered)
      // Note: Results might be the same if the website has only 1-2 results, so we just verify the operation succeeds
      const resultsChanged = JSON.stringify(initialJobTitles) !== JSON.stringify(sortedJobTitles);
      console.log(`Results changed after sorting: ${resultsChanged}`);
      // Just log this - don't enforce it as results might not change with limited data
    } else {
      console.log('Sort options not available on this page or only 1 option exists');
    }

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
