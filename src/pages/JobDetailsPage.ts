/**
 * Job Details Page Object
 *
 * Represents the job details/job posting page.
 * Handles viewing and saving individual job details.
 */

import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { Button } from '../components/Buttons';

export class JobDetailsPage extends BasePage {
  // Locators
  public readonly jobDetailTitle: Locator;
  private saveJobButtonComponent: Button;

  constructor(page: Page) {
    super(page);

    // Use role-based selectors - discovered via codegen
    this.jobDetailTitle = page.getByRole('heading', { level: 1 });
    // Use .first() to handle strict mode - there are 2 Save buttons on the page
    this.saveJobButtonComponent = new Button(page.getByLabel('Save Job').first());
  }

  /**
   * Save the job by clicking Save button
   */
  async saveJob(): Promise<void> {
    await this.saveJobButtonComponent.waitFor();
    await this.saveJobButtonComponent.click();
    await this.page.waitForLoadState('domcontentloaded');
  }
}
