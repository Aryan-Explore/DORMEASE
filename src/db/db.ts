/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import {
  User,
  HostelBlock,
  Room,
  MealSchedule,
  MealFeedback,
  MaintenanceRequest,
  LaundryRecord,
  Announcement,
  LeaveRequest,
  AttendanceRecord,
  UserRole,
  MealType,
  MaintenanceCategory,
  MaintenanceStatus,
  LaundryStatus,
  AnnouncementPriority,
  LeaveStatus,
  DashboardStats
} from '../types.js';

const DB_FILE = path.join(process.cwd(), 'dormease-db.json');

export interface DormEaseDB {
  users: User[];
  hostelBlocks: HostelBlock[];
  rooms: Room[];
  mealSchedules: MealSchedule[];
  mealFeedback: MealFeedback[];
  maintenanceRequests: MaintenanceRequest[];
  laundryRecords: LaundryRecord[];
  announcements: Announcement[];
  leaveRequests: LeaveRequest[];
  attendanceRecords: AttendanceRecord[];
}

// Initial empty DB structure
const emptyDB = (): DormEaseDB => ({
  users: [],
  hostelBlocks: [],
  rooms: [],
  mealSchedules: [],
  mealFeedback: [],
  maintenanceRequests: [],
  laundryRecords: [],
  announcements: [],
  leaveRequests: [],
  attendanceRecords: []
});

export class Database {
  private data: DormEaseDB;

  constructor() {
    this.data = emptyDB();
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
        console.log('Database loaded successfully from file.');
      } else {
        console.log('No database file found. Seeding initial data...');
        this.seed();
        this.save();
      }
    } catch (error) {
      console.error('Failed to load database. Initializing empty:', error);
      this.data = emptyDB();
    }
  }

  public save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (error) {
      console.error('Failed to save database:', error);
    }
  }

  // Seeding realistic mock data
  private seed() {
    // 1. Seed Admin
    const admin: User = {
      id: 'admin-1',
      email: 'admin@college.edu',
      password: 'password123',
      role: 'admin',
      name: 'Dr. Ramesh Sharma',
      contact: '+91 98765 43210',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.users.push(admin);

    // 2. Seed Wardens
    const warden1: User = {
      id: 'warden-1',
      email: 'warden1@college.edu',
      password: 'password123',
      role: 'warden',
      name: 'Prof. Rajesh Iyer',
      contact: '+91 94440 12345',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const warden2: User = {
      id: 'warden-2',
      email: 'warden2@college.edu',
      password: 'password123',
      role: 'warden',
      name: 'Dr. Sunita Deshmukh',
      contact: '+91 95551 23456',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.users.push(warden1, warden2);

    // 3. Seed Hostel Blocks
    const blockA: HostelBlock = {
      id: 'block-a',
      name: 'Hostel Block A (Boys)',
      wardenId: warden1.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const blockB: HostelBlock = {
      id: 'block-b',
      name: 'Hostel Block B (Girls)',
      wardenId: warden2.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.hostelBlocks.push(blockA, blockB);

    // 4. Seed Rooms for Block A and Block B
    // We will create 20 rooms per block, numbered 101-110, 201-210
    // Each room has a capacity of 3
    const createRooms = (blockId: string, prefix: string) => {
      const roomsList: Room[] = [];
      for (const floor of [1, 2]) {
        for (let r = 1; r <= 15; r++) {
          const roomNum = `${floor}${r < 10 ? '0' + r : r}`;
          roomsList.push({
            id: `room-${blockId}-${roomNum}`,
            number: roomNum,
            blockId,
            capacity: 3,
            occupiedCount: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
        }
      }
      return roomsList;
    };

    const roomsA = createRooms(blockA.id, 'A');
    const roomsB = createRooms(blockB.id, 'B');
    this.data.rooms.push(...roomsA, ...roomsB);

    // 5. Seed 100 Students (50 boys in Block A, 50 girls in Block B)
    const firstNamesBoys = [
      'Aarav', 'Kabir', 'Ishaan', 'Vihaan', 'Arjun', 'Sai', 'Aditya', 'Rohan', 'Rahul', 'Abhishek',
      'Amit', 'Kunal', 'Manish', 'Rohit', 'Siddharth', 'Vikas', 'Yash', 'Vikram', 'Varun', 'Akash',
      'Deep', 'Parth', 'Pranav', 'Nikhil', 'Dev', 'Ayush', 'Rudra', 'Dhruv', 'Aniket', 'Sanjay',
      'Alok', 'Tushar', 'Shreyas', 'Gaurav', 'Mayank', 'Harsh', 'Piyush', 'Abhay', 'Rishabh', 'Saurabh',
      'Tanmay', 'Chirag', 'Aman', 'Siddhesh', 'Utkarsh', 'Raman', 'Kartik', 'Vivek', 'Mohit', 'Anuj'
    ];

    const firstNamesGirls = [
      'Anya', 'Diya', 'Isha', 'Kavya', 'Riya', 'Ananya', 'Kiara', 'Meera', 'Neha', 'Pooja',
      'Sneha', 'Swati', 'Tanvi', 'Shreya', 'Preeti', 'Shruti', 'Priya', 'Aditi', 'Divya', 'Aarti',
      'Simran', 'Sakshi', 'Pallavi', 'Ritu', 'Nisha', 'Kriti', 'Megha', 'Akansha', 'Srishti', 'Kajal',
      'Priyanka', 'Prerna', 'Garima', 'Aishwarya', 'Anushka', 'Rashi', 'Snehal', 'Ishita', 'Arushi', 'Gauri',
      'Bhumika', 'Payal', 'Monal', 'Ritika', 'Vaidehi', 'Shalini', 'Nidhi', 'Komal', 'Sapna', 'Tanaya'
    ];

    const surnames = [
      'Sharma', 'Verma', 'Gupta', 'Patel', 'Mehta', 'Varma', 'Kumar', 'Singh', 'Joshi', 'Iyer',
      'Nair', 'Rao', 'Reddy', 'Das', 'Banerjee', 'Chatterjee', 'Chawla', 'Gill', 'Mishra', 'Prasad',
      'Choudhury', 'Pandey', 'Dubey', 'Saxena', 'Trivedi', 'Bose', 'Sinha', 'Thakur', 'Kulkarni', 'Deshpande'
    ];

    // Seed Boys in Block A
    let roomIndexA = 0;
    for (let i = 0; i < 50; i++) {
      const fName = firstNamesBoys[i] || `BoyName${i}`;
      const sName = surnames[i % surnames.length];
      const name = `${fName} ${sName}`;
      const email = `student.boy${i + 1}@college.edu`;
      const rollNo = `2024CSB${1000 + i + 1}`;
      
      // Determine room (capacity 3, so every 3 students get same room)
      if (roomIndexA >= roomsA.length) roomIndexA = 0;
      const room = roomsA[roomIndexA];
      if (room.occupiedCount >= room.capacity) {
        roomIndexA++;
      }
      const allocatedRoom = roomsA[roomIndexA];
      allocatedRoom.occupiedCount++;

      const student: User = {
        id: `student-boy-${i + 1}`,
        email,
        password: 'password123',
        role: 'student',
        name,
        contact: `+91 9${Math.floor(100000000 + Math.random() * 900000000)}`,
        rollNo,
        blockId: blockA.id,
        roomId: allocatedRoom.id,
        avatar: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${fName}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      this.data.users.push(student);
    }

    // Seed Girls in Block B
    let roomIndexB = 0;
    for (let i = 0; i < 50; i++) {
      const fName = firstNamesGirls[i] || `GirlName${i}`;
      const sName = surnames[(i + 10) % surnames.length];
      const name = `${fName} ${sName}`;
      const email = `student.girl${i + 1}@college.edu`;
      const rollNo = `2024CSG${2000 + i + 1}`;
      
      // Determine room
      if (roomIndexB >= roomsB.length) roomIndexB = 0;
      const room = roomsB[roomIndexB];
      if (room.occupiedCount >= room.capacity) {
        roomIndexB++;
      }
      const allocatedRoom = roomsB[roomIndexB];
      allocatedRoom.occupiedCount++;

      const student: User = {
        id: `student-girl-${i + 1}`,
        email,
        password: 'password123',
        role: 'student',
        name,
        contact: `+91 9${Math.floor(100000000 + Math.random() * 900000000)}`,
        rollNo,
        blockId: blockB.id,
        roomId: allocatedRoom.id,
        avatar: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${fName}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      this.data.users.push(student);
    }

    // Update Room references with actual counts
    this.data.rooms.forEach(r => {
      const roomInDB = this.data.rooms.find(x => x.id === r.id);
      if (roomInDB) {
        roomInDB.occupiedCount = r.occupiedCount;
      }
    });

    // 6. Seed Indian Meal Schedule
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const mealMenus: Record<string, Record<MealType, { menu: string; timings: string }>> = {
      Monday: {
        breakfast: { menu: 'Aloo Paratha with Curd, Pickle, and Tea/Coffee', timings: '7:30 AM - 9:30 AM' },
        lunch: { menu: 'Dal Tadka, Seasonal Mix Veg, Jeera Rice, Chapati, Salad', timings: '12:30 PM - 2:30 PM' },
        dinner: { menu: 'Egg Curry / Paneer Bhurji, Dal Fry, Steamed Rice, Butter Roti', timings: '7:00 PM - 9:00 PM' }
      },
      Tuesday: {
        breakfast: { menu: 'Idli Sambar with Coconut Chutney and Tea/Coffee', timings: '7:30 AM - 9:30 AM' },
        lunch: { menu: 'Chole Bhature, Boondi Raita, Onion salad', timings: '12:30 PM - 2:30 PM' },
        dinner: { menu: 'Chicken Masala / Kadai Paneer, Yellow Dal, Pulao, Chapati', timings: '7:00 PM - 9:00 PM' }
      },
      Wednesday: {
        breakfast: { menu: 'Poha with Sev, Jalebi, and Tea/Coffee', timings: '7:30 AM - 9:30 AM' },
        lunch: { menu: 'Rajma Masala, Aloo Jeera, Plain Rice, Chapati, Papad', timings: '12:30 PM - 2:30 PM' },
        dinner: { menu: 'Veg Korma / Fish Curry, Dal Makhani, Steamed Rice, Tandoori Roti', timings: '7:00 PM - 9:00 PM' }
      },
      Thursday: {
        breakfast: { menu: 'Bread Butter/Jam, Scrambled Eggs / Sprouts, Milk/Tea', timings: '7:30 AM - 9:30 AM' },
        lunch: { menu: 'Kadi Pakoda, Methi Aloo, Basmati Rice, Chapati', timings: '12:30 PM - 2:30 PM' },
        dinner: { menu: 'Mutter Paneer, Dal Fry, Peas Pulao, Chapati, Kheer', timings: '7:00 PM - 9:00 PM' }
      },
      Friday: {
        breakfast: { menu: 'Masala Dosa with Sambar and Chutney, Tea/Coffee', timings: '7:30 AM - 9:30 AM' },
        lunch: { menu: 'Veg Biryani with Raita, Mirchi Ka Salan, Green Salad', timings: '12:30 PM - 2:30 PM' },
        dinner: { menu: 'Butter Chicken / Shahi Paneer, Dal Tadka, Jeera Rice, Rumali Roti', timings: '7:00 PM - 9:00 PM' }
      },
      Saturday: {
        breakfast: { menu: 'Veg Cutlet, Toast, Banana, Tea/Coffee', timings: '7:30 AM - 9:30 AM' },
        lunch: { menu: 'Aloo Gobi, Black Masoor Dal, Steamed Rice, Chapati', timings: '12:30 PM - 2:30 PM' },
        dinner: { menu: 'Pav Bhaji / Egg Bhurji Pav, Onion Salad, Gulab Jamun', timings: '7:00 PM - 9:00 PM' }
      },
      Sunday: {
        breakfast: { menu: 'Puri Bhaji, Halwa, Butter Milk/Tea', timings: '7:30 AM - 9:30 AM' },
        lunch: { menu: 'Special Dum Biryani (Chicken/Paneer), Raita, Cold Drink', timings: '12:30 PM - 2:30 PM' },
        dinner: { menu: 'Pasta Primavera, Garlic Bread, Roasted Veggies, Ice Cream', timings: '7:00 PM - 9:00 PM' }
      }
    };

    let mealIdCounter = 1;
    for (const day of days) {
      for (const mType of ['breakfast', 'lunch', 'dinner'] as MealType[]) {
        const item = mealMenus[day][mType];
        this.data.mealSchedules.push({
          id: `meal-${mealIdCounter++}`,
          dayOfWeek: day,
          mealType: mType,
          menu: item.menu,
          timings: item.timings,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
    }

    // 7. Seed Meal Feedback
    // We will generate 30 meal feedback records from various students
    const commentsGood = ['Excellent taste today!', 'Very fresh and warm.', 'Love the sambar!', 'Gulab jamun was superb!'];
    const commentsAverage = ['Puri was too oily.', 'Salt was a bit less.', 'Bread could be toasted more.', 'Ok but can be better.'];
    const commentsBad = ['Dal was too watery.', 'Rice was undercooked.', 'The paneer was too chewy.', 'Samosa was cold.'];

    for (let f = 0; f < 30; f++) {
      const student = this.data.users.find(u => u.role === 'student' && u.id.endsWith(`-${(f % 45) + 1}`))!;
      const meal = this.data.mealSchedules[f % this.data.mealSchedules.length];
      
      let rating = 4;
      let comments = commentsGood[f % commentsGood.length];
      if (f % 5 === 0) {
        rating = 2;
        comments = commentsBad[f % commentsBad.length];
      } else if (f % 3 === 0) {
        rating = 3;
        comments = commentsAverage[f % commentsAverage.length];
      } else if (f % 4 === 0) {
        rating = 5;
      }

      this.data.mealFeedback.push({
        id: `feedback-${f + 1}`,
        studentId: student.id,
        studentName: student.name,
        mealScheduleId: meal.id,
        mealType: meal.mealType,
        rating,
        comments,
        date: new Date(Date.now() - (f % 5) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }

    // 8. Seed Maintenance Requests
    const complaints = [
      { title: 'Water leakage in bathroom', desc: 'Water is dripping constantly from the flush pipe in toilet 3 on 2nd floor.', cat: 'plumbing' as MaintenanceCategory, status: 'in_progress' as MaintenanceStatus },
      { title: 'Flickering tube light', desc: 'The tube light in corridor A-2 is flickering since yesterday night.', cat: 'electrical' as MaintenanceCategory, status: 'in_progress' as MaintenanceStatus },
      { title: 'Broken desk chair in 312', desc: 'One of the legs of the study table chair is broken and unstable.', cat: 'carpentry' as MaintenanceCategory, status: 'submitted' as MaintenanceStatus },
      { title: 'Blocked shower drain', desc: 'The main shower drain in the common washroom is clogged and causing water logging.', cat: 'plumbing' as MaintenanceCategory, status: 'resolved' as MaintenanceStatus },
      { title: 'Door latch not working', desc: 'The door lock/latch in room 104 is loose and does not latch securely from outside.', cat: 'carpentry' as MaintenanceCategory, status: 'resolved' as MaintenanceStatus },
      { title: 'Wall dampness and paint peeling', desc: 'The back wall of room 205 has severe dampness due to AC leak outside.', cat: 'masonry' as MaintenanceCategory, status: 'submitted' as MaintenanceStatus }
    ];

    complaints.forEach((c, idx) => {
      const student = this.data.users.find(u => u.role === 'student' && u.blockId === (idx % 2 === 0 ? 'block-a' : 'block-b'))!;
      const room = this.data.rooms.find(r => r.id === student.roomId)!;
      const block = this.data.hostelBlocks.find(b => b.id === student.blockId)!;
      
      this.data.maintenanceRequests.push({
        id: `complaint-${idx + 1}`,
        studentId: student.id,
        studentName: student.name,
        title: c.title,
        category: c.cat,
        description: c.desc,
        status: c.status,
        roomId: student.roomId || '',
        roomNumber: room ? room.number : 'Unknown',
        blockName: block ? block.name : 'Unknown',
        createdAt: new Date(Date.now() - (idx + 1) * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      });
    });

    // 9. Seed Laundry Records
    // Generate active laundry records
    for (let l = 0; l < 15; l++) {
      const student = this.data.users.find(u => u.role === 'student' && u.id.endsWith(`-${(l % 30) + 5}`))!;
      const room = this.data.rooms.find(r => r.id === student.roomId)!;
      
      const statuses: LaundryStatus[] = ['pending_pickup', 'washing', 'ready_for_pickup', 'delivered'];
      const status = statuses[l % statuses.length];
      
      this.data.laundryRecords.push({
        id: `laundry-${l + 1}`,
        studentId: student.id,
        studentName: student.name,
        pickupDate: new Date(Date.now() - (l % 4 + 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        deliveryDate: new Date(Date.now() + (l % 2) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status,
        floor: room ? room.number[0] : '1',
        machine: `Machine ${l % 4 + 1}`,
        itemsCount: 5 + (l % 6),
        roomNumber: room ? room.number : '101',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }

    // 10. Seed Announcements
    const announcementsList = [
      { title: 'Hostel Night Event', content: 'We are organizing the annual Hostel Night this Saturday at 7:00 PM in the central lawn. Live music, interactive games, and a special buffet dinner are scheduled. Attendance is encouraged!', priority: 'normal' as AnnouncementPriority },
      { title: 'Semester Registration Deadlines', content: 'All residents are required to clear their outstanding hostel dues by June 30th to be eligible for hostel allocation next semester. Bring your receipts to the Warden office.', priority: 'important' as AnnouncementPriority },
      { title: 'Water Supply Shutdown Notice', content: 'Please note there will be a temporary water supply shutdown tomorrow (Wednesday) from 10:00 AM to 1:00 PM for overhead tank cleaning. Please store water accordingly.', priority: 'emergency' as AnnouncementPriority }
    ];

    announcementsList.forEach((a, idx) => {
      this.data.announcements.push({
        id: `announcement-${idx + 1}`,
        authorId: warden1.id,
        authorName: warden1.name,
        title: a.title,
        content: a.content,
        priority: a.priority,
        date: new Date(Date.now() - idx * 12 * 60 * 60 * 1000).toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    });

    // 11. Seed Student Attendance Records & Leave Requests
    // For simplicity, we seed attendance statistics (such as 30 days history for 10 students, and simple records for others)
    // To keep it light, let's create dynamic daily records for students for the last 5 days
    for (let d = 0; d < 5; d++) {
      const dateStr = new Date(Date.now() - d * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      // Seed first 30 students daily attendance
      for (let s = 1; s <= 30; s++) {
        const student = this.data.users.find(u => u.role === 'student' && u.id === `student-boy-${s}`)!;
        if (student) {
          // 90% chance present
          const isPresent = Math.random() > 0.1;
          this.data.attendanceRecords.push({
            id: `att-${d}-${s}`,
            studentId: student.id,
            studentName: student.name,
            date: dateStr,
            status: isPresent ? 'present' : 'absent',
            verifiedBy: 'warden-1',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
        }
      }
    }

    // Seed some leave requests
    const leaves = [
      { start: '2026-06-25', end: '2026-06-28', reason: 'Going home for sister marriage ceremony.', status: 'pending' as LeaveStatus },
      { start: '2026-06-15', end: '2026-06-18', reason: 'Medical emergency - dental surgery checkup.', status: 'approved' as LeaveStatus },
      { start: '2026-06-10', end: '2026-06-12', reason: 'Hackathon participation at IIT Bombay.', status: 'approved' as LeaveStatus }
    ];

    leaves.forEach((lv, idx) => {
      const student = this.data.users.find(u => u.role === 'student' && u.id === `student-boy-${idx + 2}`)!;
      if (student) {
        this.data.leaveRequests.push({
          id: `leave-${idx + 1}`,
          studentId: student.id,
          studentName: student.name,
          startDate: lv.start,
          endDate: lv.end,
          reason: lv.reason,
          status: lv.status,
          approvedBy: lv.status === 'approved' ? 'warden-1' : undefined,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
    });

    console.log(`Database seeded successfully. Seeded ${this.data.users.length} users, ${this.data.rooms.length} rooms, ${this.data.mealSchedules.length} meals.`);
  }

  // API Methods
  public getUsers() { return this.data.users; }
  public getHostelBlocks() { return this.data.hostelBlocks; }
  public getRooms() { return this.data.rooms; }
  public getMealSchedules() { return this.data.mealSchedules; }
  public getMealFeedback() { return this.data.mealFeedback; }
  public getMaintenanceRequests() { return this.data.maintenanceRequests; }
  public getLaundryRecords() { return this.data.laundryRecords; }
  public getAnnouncements() { return this.data.announcements; }
  public getLeaveRequests() { return this.data.leaveRequests; }
  public getAttendanceRecords() { return this.data.attendanceRecords; }

  // Generic creators
  public addUser(user: Omit<User, 'createdAt' | 'updatedAt'>): User {
    const newUser: User = {
      ...user,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  public updateStudentProfile(userId: string, updates: Partial<Pick<User, 'name' | 'contact' | 'avatar'>>): User | null {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) return null;
    Object.assign(user, updates);
    user.updatedAt = new Date().toISOString();
    this.save();
    return user;
  }

  public addMealFeedback(feedback: Omit<MealFeedback, 'id' | 'createdAt' | 'updatedAt'>): MealFeedback {
    const newFeedback: MealFeedback = {
      ...feedback,
      id: `feedback-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.mealFeedback.push(newFeedback);
    this.save();
    return newFeedback;
  }

  public addMaintenanceRequest(request: Omit<MaintenanceRequest, 'id' | 'createdAt' | 'updatedAt'>): MaintenanceRequest {
    const newRequest: MaintenanceRequest = {
      ...request,
      id: `complaint-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.maintenanceRequests.push(newRequest);
    this.save();
    return newRequest;
  }

  public updateMaintenanceStatus(id: string, status: MaintenanceStatus): MaintenanceRequest | null {
    const req = this.data.maintenanceRequests.find(r => r.id === id);
    if (!req) return null;
    req.status = status;
    req.updatedAt = new Date().toISOString();
    this.save();
    return req;
  }

  public addLaundryRecord(record: Omit<LaundryRecord, 'id' | 'createdAt' | 'updatedAt'>): LaundryRecord {
    const newRecord: LaundryRecord = {
      ...record,
      id: `laundry-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.laundryRecords.push(newRecord);
    this.save();
    return newRecord;
  }

  public updateLaundryStatus(id: string, status: LaundryStatus): LaundryRecord | null {
    const req = this.data.laundryRecords.find(r => r.id === id);
    if (!req) return null;
    req.status = status;
    req.updatedAt = new Date().toISOString();
    this.save();
    return req;
  }

  public addAnnouncement(announcement: Omit<Announcement, 'id' | 'createdAt' | 'updatedAt'>): Announcement {
    const newAnnouncement: Announcement = {
      ...announcement,
      id: `announcement-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.announcements.unshift(newAnnouncement); // New ones at the top
    this.save();
    return newAnnouncement;
  }

  public deleteAnnouncement(id: string): boolean {
    const index = this.data.announcements.findIndex(a => a.id === id);
    if (index === -1) return false;
    this.data.announcements.splice(index, 1);
    this.save();
    return true;
  }

  public editAnnouncement(id: string, title: string, content: string, priority: AnnouncementPriority): Announcement | null {
    const ann = this.data.announcements.find(a => a.id === id);
    if (!ann) return null;
    ann.title = title;
    ann.content = content;
    ann.priority = priority;
    ann.updatedAt = new Date().toISOString();
    this.save();
    return ann;
  }

  public addLeaveRequest(leave: Omit<LeaveRequest, 'id' | 'createdAt' | 'updatedAt'>): LeaveRequest {
    const newLeave: LeaveRequest = {
      ...leave,
      id: `leave-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.leaveRequests.push(newLeave);
    this.save();
    return newLeave;
  }

  public updateLeaveStatus(id: string, status: LeaveStatus, wardenId: string): LeaveRequest | null {
    const req = this.data.leaveRequests.find(r => r.id === id);
    if (!req) return null;
    req.status = status;
    req.approvedBy = wardenId;
    req.updatedAt = new Date().toISOString();
    this.save();
    return req;
  }

  public addAttendanceRecord(record: Omit<AttendanceRecord, 'id' | 'createdAt' | 'updatedAt'>): AttendanceRecord {
    // Avoid double record for same student same day
    const existingIdx = this.data.attendanceRecords.findIndex(
      r => r.studentId === record.studentId && r.date === record.date
    );
    if (existingIdx !== -1) {
      this.data.attendanceRecords[existingIdx].status = record.status;
      this.data.attendanceRecords[existingIdx].updatedAt = new Date().toISOString();
      this.save();
      return this.data.attendanceRecords[existingIdx];
    }

    const newRecord: AttendanceRecord = {
      ...record,
      id: `att-${Date.now()}-${Math.floor(Math.random()*100)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.attendanceRecords.push(newRecord);
    this.save();
    return newRecord;
  }

  // Analytics
  public getDashboardStats(): DashboardStats {
    const totalStudents = this.data.users.filter(u => u.role === 'student').length;
    const activeComplaints = this.data.maintenanceRequests.filter(r => r.status !== 'resolved').length;
    
    const feedbackList = this.data.mealFeedback;
    const avgFoodRating = feedbackList.length > 0
      ? Number((feedbackList.reduce((acc, f) => acc + f.rating, 0) / feedbackList.length).toFixed(1))
      : 4.0;
      
    const pendingLaundry = this.data.laundryRecords.filter(r => r.status !== 'delivered').length;
    
    const totalRooms = this.data.rooms.length;
    const occupiedRooms = this.data.rooms.filter(r => r.occupiedCount > 0).length;
    const occupiedRoomsPercentage = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

    return {
      totalStudents,
      activeComplaints,
      avgFoodRating,
      pendingLaundry,
      occupiedRoomsPercentage,
      totalRooms,
      occupiedRooms
    };
  }
}

export const dbInstance = new Database();
