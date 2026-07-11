import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type TeamDocument = HydratedDocument<TeamEntity>;

@Schema({ timestamps: true, collection: 'teams' })
export class TeamEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'WorkspaceEntity',
    required: true,
    index: true,
  })
  workspace_id!: Types.ObjectId;

  @Prop({ required: true })
  name!: string;

  @Prop()
  description?: string;

  @Prop({ type: Types.ObjectId, ref: 'UserEntity' })
  lead_id?: Types.ObjectId;

  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;
  @Prop()
  deletedAt?: Date;
}

export const TeamSchema = SchemaFactory.createForClass(TeamEntity);
