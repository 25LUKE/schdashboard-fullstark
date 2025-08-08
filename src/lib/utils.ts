import { auth } from "@clerk/nextjs/server";

const { userId, sessionClaims } = await auth();
// Check if the user is authenticated and has a session
export const role = (sessionClaims?.metadata as { role?: string })?.role;
export const currentUserId = userId;


const CurrentWorkWeek = () => {
     const today = new Date();
     const dayOfWeek = today.getDay();
     const startOfWeek = new Date(today);

     // Adjust the start of the week to Monday
     // If today is Sunday, set the start of the week to next Monday
     if(dayOfWeek === 0 ) {
          startOfWeek.setDate(today.getDate() + 1); // If today is Sunday, set to next Monday
     }
     if(dayOfWeek === 6) {
          startOfWeek.setDate(today.getDate() + 2); // If today is Saturday, set to next Monday
     } else {
          startOfWeek.setDate(today.getDate() - (dayOfWeek - 1)); // Adjust to the previous Monday
     }
     startOfWeek.setHours(0, 0, 0, 0); // Set to start of the day

     return startOfWeek;
}

export const ajustScheduleToCurrentWeek = (
     lessons: { title: string; start: Date; end: Date }[]
):{ title: string; start: Date; end: Date }[] => {
     const startOfWeek = CurrentWorkWeek();
     return lessons.map(lesson => {
          const lessonDayOfWeek = lesson.start.getDay();

          const daysFromMonday = lessonDayOfWeek === 0 ? 6 : lessonDayOfWeek - 1; // Adjust Sunday to be the last day of the week
          // Adjust the start and end dates to the current week
          // If the lesson is on a Sunday, it will be adjusted to the next Monday
          const adjustStartDate = new Date(startOfWeek);
          // Set the start date to the start of the day (00:00:00)
          adjustStartDate.setDate(startOfWeek.getDate() + daysFromMonday);
          adjustStartDate.setHours(
               lesson.start.getHours(),
               lesson.start.getMinutes(),
               lesson.start.getSeconds(),
          );
          // Adjust the end date to the same day as the start date
          const adjustEndDate = new Date(startOfWeek);
          // Set the end date to the end of the day (23:59:59)
          adjustEndDate.setHours(
               lesson.end.getHours(),
               lesson.end.getMinutes(),
               lesson.end.getSeconds(),
               lesson.end.getMilliseconds()
          ); // Set to end of the day

          return {
               title: lesson.title,
               start: adjustStartDate,
               end: adjustEndDate,
          };
     });
}