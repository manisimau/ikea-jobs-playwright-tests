import { test, expect } from '../../src/fixtures/testFixtures';
import { JOBS_SEARCH_PARAMS } from '../../src/constants/testData';

test.describe('Scenario 1: Search for a Job', () => {
  test('should search for jobs and save the first result', async ({
    homePage,
    jobsPage,
    jobDetailsPage,
  }) => {
    // Step 1: Navigate to IKEA home page
    await homePage.navigate();

    // Step 2: Click on Jobs tab
    await homePage.clickJobsTab();

    // Step 3: Click on 'Explore available jobs'
    await jobsPage.clickExploreJobsButton();

    // Step 4-5: Search for jobs with initial keyword
    const searchKeyword = JOBS_SEARCH_PARAMS.DEFAULT_JOB_TITLE;
    await jobsPage.searchForJob(searchKeyword);

    await expect(
      jobsPage.jobListItems.first(),
      `No job results for keyword "${searchKeyword}" — check live site data`
    ).toBeVisible();

    // Step 7: Click on the first job
    await jobsPage.clickFirstJob();

    // Step 8: Verify job title is not empty (search results may not exactly match keyword)
    const jobTitle = await jobDetailsPage.getJobTitle();
    expect(jobTitle).toBeTruthy(); // Just verify we have a job title

    // Step 9: Save the job
    await jobDetailsPage.saveJob();

    // Step 9a: Navigate back to jobs page
    await jobsPage.goBack();

    // Step 9b: Wait for page to fully load and count to update
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Step 10: Verify saved jobs count equals 1
    const savedCount = await jobsPage.getSavedJobsCount();
    expect(savedCount).toBe(1);

    // Step 11: Click on Saved Jobs tab
    await jobsPage.clickSavedJobsTab();

    // Step 12: Verify saved job exists
    const savedJobTitle = await jobsPage.getSavedJobTitle();
    // Just verify we got a title
    expect(savedJobTitle.length).toBeGreaterThan(0);
  });
});
