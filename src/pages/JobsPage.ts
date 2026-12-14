/**
 * Jobs Page Object
 *
 * Represents the IKEA jobs/careers page.
 * Handles job search, filtering, and navigation.
 *
 * Uses component-based architecture for better maintainability
 * and encapsulation of element interactions.
 */

import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { TextInput } from '../components/TextInput';
import { Dropdown } from '../components/Dropdowns';
import { Button } from '../components/Buttons';
import { URLS } from '../constants/urls';

export class JobsPage extends BasePage {
  // Job exploration components
  private exploreJobsButton: Button;
  private searchJobTitleInput: TextInput;
  private searchJobsButton: Button;

  // Job display locators (complex interactions, keep as locators)
  private firstJobItem: Locator;
  private jobTitle: Locator;

  // Job save components
  private saveJobButton: Button;
  public readonly savedJobsBadge: Locator;
  private savedJobsTab: Button;

  // Subscription components
  public readonly emailInput: TextInput;
  public readonly categorySelect: Dropdown;
  public readonly locationInput: TextInput;
  private addJobAlertButton: Button;
  private signUpButton: Button;

  public readonly jobListItems: Locator;
  private nextPageButton: Locator;
  public readonly currentPageNumber: Locator;

  constructor(page: Page) {
    super(page);

    // Initialize job search components with role-based locators
    this.exploreJobsButton = new Button(page.getByRole('link', { name: 'Explore available jobs' }));
    this.searchJobTitleInput = new TextInput(
      page.getByRole('searchbox', { name: 'Keyword Search' })
    );
    this.searchJobsButton = new Button(
      page.locator('button[data-last-action="search-submit"].button--blue')
    );

    // Initialize job result locators
    this.firstJobItem = page
      .locator('a')
      .filter({ hasText: /Manager|Designer|Developer|Accountant|Customer/ })
      .first();
    this.jobTitle = page.getByRole('heading').first();

    // Initialize job save components
    this.saveJobButton = new Button(page.getByLabel('Save Job'));
    this.savedJobsBadge = page.getByRole('button', { name: /saved\s+jobs\s*\(\d+\)/i });
    this.savedJobsTab = new Button(page.getByRole('button', { name: /saved\s+jobs/i }));

    // Initialize subscription components with role-based locators
    this.emailInput = new TextInput(
      page.locator('input[type="email"]').or(page.getByPlaceholder(/email/i)).first()
    );
    this.categorySelect = new Dropdown(page.getByRole('combobox', { name: 'Category' }));
    this.locationInput = new TextInput(
      page.getByRole('combobox', {
        name: 'Location Type to Search for a Location',
      })
    );
    this.addJobAlertButton = new Button(page.getByRole('button', { name: 'Add Job Alert' }));
    this.signUpButton = new Button(page.getByRole('button', { name: 'Submit Job Alerts' }));

    this.jobListItems = page
      .locator('a')
      .filter({ hasText: /Manager|Designer|Developer|Accountant|Customer/ });
    this.nextPageButton = page.getByRole('button', { name: 'Next' });
    this.currentPageNumber = page.getByRole('spinbutton', { name: 'Page' });
  }

  /**
   * Navigate to jobs page
   */
  async navigate(): Promise<void> {
    await this.goto(URLS.jobsPage);
  }

  /**
   * Click "Explore available jobs" button
   */
  async clickExploreJobsButton(): Promise<void> {
    await this.exploreJobsButton.waitFor({ timeout: 10000 });
    await this.exploreJobsButton.click();
    await this.page.waitForLoadState('domcontentloaded');
    // Handle cookie modal if it appears after navigation
  }

  /**
   * Search for jobs by title
   * @param jobTitle Job title to search for
   */
  async searchForJob(jobTitle: string): Promise<void> {
    await this.searchJobTitleInput.fill(jobTitle);

    await this.searchJobsButton.click();

    // Wait for search results to load
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Click on the first job in search results
   */
  async clickFirstJob(): Promise<void> {
    await this.firstJobItem.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Get the title of the first job in the list
   */
  async getFirstJobTitle(): Promise<string> {
    await this.jobTitle.waitFor();
    const text = await this.jobTitle.textContent();
    return text ?? '';
  }

  /**
   * Save the current job by clicking Save button
   */
  async saveCurrentJob(): Promise<void> {
    await this.saveJobButton.waitFor();
    await this.saveJobButton.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Click on Saved Jobs tab
   */
  async clickSavedJobsTab(): Promise<void> {
    await this.savedJobsTab.waitFor();
    await this.savedJobsTab.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Get title of saved job
   */
  async getSavedJobTitle(): Promise<string> {
    await this.jobTitle.waitFor();
    const text = await this.jobTitle.textContent();
    return text ?? '';
  }

  /**
   * Navigate back to previous page
   */
  async goBack(): Promise<void> {
    await this.page.goBack();
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Subscribe for job alerts with email
   * @param email Email address to subscribe
   */
  async subscribeWithEmail(email: string): Promise<void> {
    await this.emailInput.waitFor();
    await this.emailInput.fill(email);
  }

  /**
   * Select a category for job alerts
   * @param category Category name to select
   */
  async selectCategory(category: string): Promise<void> {
    await this.categorySelect.waitFor();

    // Use selectOption with value matcher that looks for partial text match
    // The actual option is "Marketing & Communication" for "Marketing" category
    const options = await this.categorySelect.getLocator().locator('option').all();
    let found = false;

    for (const option of options) {
      const text = await option.textContent();
      if (text?.includes(category)) {
        const value = await option.getAttribute('value');
        await this.categorySelect.selectByValue(value ?? '');
        found = true;
        break;
      }
    }

    if (!found) {
      throw new Error(`Category "${category}" not found`);
    }
  }

  /**
   * Enter location for job alerts
   * @param location Location name
   */
  async enterLocation(location: string): Promise<void> {
    await this.locationInput.getLocator().pressSequentially(location);

    // Scope the suggestion search to the listbox owned by this combobox (via aria-controls)
    const listboxId = await this.locationInput.getLocator().getAttribute('aria-controls');
    const listbox = this.page.locator(`#${listboxId}`);
    const firstOption = listbox.getByRole('option').first();
    await expect(firstOption, `No location suggestions found for "${location}"`).toBeVisible();
    await firstOption.click();
  }

  /**
   * Click "Add Job Alert" button to add the selected category/location pair to the alert list
   */
  async clickAddJobAlert(): Promise<void> {
    await this.addJobAlertButton.click();
  }

  /**
   * Sign up for job alerts
   */
  async clickSignUp(): Promise<void> {
    await this.signUpButton.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async clickNextPage(): Promise<void> {
    await this.nextPageButton.click();
  }
}
