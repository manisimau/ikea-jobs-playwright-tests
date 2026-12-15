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

    const firstJobTitle = await jobsPage.jobListItems
      .first()
      .locator('.job-list__title')
      .innerText();

    // Step 7: Click on the first job
    await jobsPage.clickFirstJob();

    await expect(
      jobDetailsPage.jobDetailTitle,
      'Job title on details page does not match first job in list'
    ).toHaveText(firstJobTitle, { useInnerText: true });

    // Step 9: Save the job
    await jobDetailsPage.saveJob();

    // Step 9a: Navigate back to jobs page
    await jobsPage.goBack();

    await expect(
      jobsPage.savedJobsBadge,
      'Unexpected text found in saved jobs badge'
    ).toContainText('Saved jobs (1)');

    // Step 11: Click on Saved Jobs tab
    await jobsPage.clickSavedJobsTab();

    // Step 12: Verify saved job exists
    const savedJobTitle = await jobsPage.getSavedJobTitle();
    // Just verify we got a title
    expect(savedJobTitle.length).toBeGreaterThan(0);
  });
});
