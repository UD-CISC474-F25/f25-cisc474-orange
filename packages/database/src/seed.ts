// import { PrismaClient } from './client';
// import { faker } from '@faker-js/faker';

// const prisma = new PrismaClient();

// async function main() {
//   // --- Users ---
//   const users = [];
//   for (let i = 0; i < 10; i++) {
//     users.push(
//       await prisma.user.create({
//         data: {
//           name: faker.person.fullName(),
//           email: faker.internet.email(),
//           bio: faker.lorem.sentence(),
//           image: faker.image.avatar(),
//         },
//       })
//     );
//   }

//   // --- Classes ---
//   const courseData = [
//     { code: 'CS101', title: 'Introduction to Computer Science' },
//     { code: 'CS201', title: 'Data Structures and Algorithms' },
//     { code: 'CS301', title: 'Database Systems' },
//     { code: 'CS401', title: 'Software Engineering' },
//     { code: 'MATH101', title: 'Calculus I' },
//     { code: 'MATH201', title: 'Linear Algebra' },
//     { code: 'PHYS101', title: 'Physics I' },
//     { code: 'ENG101', title: 'English Composition' },
//     { code: 'HIST201', title: 'World History' },
//     { code: 'BIO101', title: 'Introduction to Biology' },
//   ];

//   const classes = [];
//   for (const course of courseData) {
//     classes.push(
//       await prisma.class.create({
//         data: {
//           code: course.code,
//           title: course.title,
//         },
//       })
//     );
//   }

//   // --- UserClass (user enrollments) ---
//   for (const user of users) {
//     const shuffledClasses = faker.helpers.shuffle(classes);
//     const selected = shuffledClasses.slice(0, faker.number.int({ min: 1, max: 3 }));
//     for (const cls of selected) {
//       await prisma.userClass.create({
//         data: {
//           userId: user.id,
//           classId: cls.id,
//         },
//       });
//     }
//   }

//   // --- Availabilities ---
//   const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
//   for (const user of users) {
//     const slots = faker.helpers.arrayElements(days, faker.number.int({ min: 1, max: 3 }));
//     for (const day of slots) {
//       await prisma.availability.create({
//         data: {
//           userId: user.id,
//           dayOfWeek: day,
//           startTime: `${faker.number.int({ min: 8, max: 14 })}:00`,
//           endTime: `${faker.number.int({ min: 15, max: 22 })}:00`,
//         },
//       });
//     }
//   }

//   // --- Likes ---
//   for (let i = 0; i < 10; i++) {
//     const selectedUsers = faker.helpers.arrayElements(users, 2);
//     if (selectedUsers.length < 2) continue;

//     const [from, to] = selectedUsers;
//     const cls = faker.helpers.arrayElement(classes)!;

//     try {
//       await prisma.like.create({
//         data: {
//           fromUserId: from.id,
//           toUserId: to.id,
//           classId: cls.id,
//         },
//       });
//     } catch {
//       // ignore duplicates
//     }
//   }

//   // --- Matches and Messages ---
//   for (let i = 0; i < 5; i++) {
//     const selectedUsers = faker.helpers.arrayElements(users, 2);
//     if (selectedUsers.length < 2) continue;

//     const [initiator, receiver] = selectedUsers;
//     const cls = faker.helpers.arrayElement(classes)!;

//     try {
//       const match = await prisma.match.create({
//         data: {
//           initiatorId: initiator.id,
//           receiverId: receiver.id,
//           classId: cls.id,
//         },
//       });

//       // --- Messages for that match ---
//       const ids = [initiator.id, receiver.id];
//       for (let j = 0; j < faker.number.int({ min: 1, max: 5 }); j++) {
//         const senderId = faker.helpers.arrayElement(ids)!;
//         const receiverId = ids.find((id) => id !== senderId)!;

//         await prisma.message.create({
//           data: {
//             matchId: match.id,
//             senderId,
//             receiverId,
//             content: faker.lorem.sentence(),
//           },
//         });
//       }
//     } catch {
//       // ignore duplicates
//     }
//   }

//   console.log('✅ Seeding finished.');
// }

// main()
//   .catch((e) => {
//     console.error(e);
//     process.exit(1);
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });