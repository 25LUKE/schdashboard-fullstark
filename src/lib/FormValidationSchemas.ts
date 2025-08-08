import { z } from "zod";

//Creating Schema
export const subjectSchema = z.object({
     id: z.coerce.number().optional(),
     name: z.string().min(1, { message: 'Subject name is required!'}),
     teachers: z.array(z.string()), //Teachers ids
});

export type SubjectSchema = z.infer<typeof subjectSchema>

//Class Schema
export const classSchema = z.object({
     id: z.coerce.number().optional(),
     name: z.string().min(1, { message: 'Class name is required!'}),
     capacity: z.coerce.number().min(1, { message: 'Capacity name is required!'}),
     gradeId: z.coerce.number().min(1, { message: 'Grade name must be required!'}),
     supervisorId: z.coerce.string().optional(), // Supervisor can be null
});

export type ClassSchema = z.infer<typeof classSchema>