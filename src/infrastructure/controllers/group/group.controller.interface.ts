import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { GroupResponseDto } from '@/infrastructure/controllers/group/dto/common/group-response.dto';
import { CreateGroupDto } from '@/infrastructure/controllers/group/dto/create-group/create-group.dto';
import { UpdateGroupDto } from '@/infrastructure/controllers/group/dto/update-group/update-group.dto';

export interface IGroupController {
  /**
   * Creates a new group within the specified workspace.
   *
   * @param workspaceId - The unique identifier of the workspace where the group will be created.
   * @param body - The payload containing the new group's properties (name, description, logoPublicId).
   * @returns A promise that resolves to the newly created `GroupResponseDto`.
   * @throws {BadRequestException} If the provided data fails validation.
   */
  createGroup(
    workspaceId: string,
    body: CreateGroupDto,
  ): Promise<GroupResponseDto>;

  /**
   * Retrieves a list of groups belonging to a specific workspace.
   * Supports optional search filtering by group name or description.
   *
   * @param req - The request object containing user information.
   * @param workspaceId - The unique identifier of the target workspace.
   * @param search - An optional search string to filter the results.
   * @returns A promise that resolves to an array of `GroupResponseDto`.
   * @throws {BadRequestException} If the search query parameters fail validation.
   */
  getGroups(
    req: RequestWithUser,
    workspaceId: string,
    search?: string,
  ): Promise<GroupResponseDto[]>;

  /**
   * Retrieves detailed information about a specific group.
   *
   * @param groupId - The unique identifier of the group to retrieve.
   * @returns A promise that resolves to the detailed `GroupResponseDto`.
   * @throws {NotFoundException} If the group with the specified ID cannot be found.
   */
  getGroup(groupId: string): Promise<GroupResponseDto>;

  /**
   * Updates an existing group's properties.
   *
   * @param groupId - The unique identifier of the group to update.
   * @param body - The payload containing the updated properties.
   * @returns A promise that resolves to the updated `GroupResponseDto`.
   * @throws {NotFoundException} If the group cannot be found.
   * @throws {BadRequestException} If the update payload fails validation.
   */
  updateGroup(groupId: string, body: UpdateGroupDto): Promise<GroupResponseDto>;

  /**
   * Permanently deletes a group from the workspace.
   *
   * @param groupId - The unique identifier of the group to be deleted.
   * @returns A promise that resolves when the group is successfully deleted.
   * @throws {NotFoundException} If the group cannot be found.
   */
  deleteGroup(groupId: string): Promise<void>;
}
