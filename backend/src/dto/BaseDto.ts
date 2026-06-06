/**
 * BaseDto — Abstract base class for all DTOs.
 * Matches the UML class diagram in the design reference.
 * Each concrete DTO extends this and implements validate().
 */
export abstract class BaseDto {
  /**
   * Validate the DTO fields.
   * Returns an array of error messages. Empty array = valid.
   */
  abstract validate(): string[];
}
