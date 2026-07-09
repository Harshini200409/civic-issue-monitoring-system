import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { emailService } from '../services/emailService';

export type IssueStatus = 'pending' | 'acknowledged' | 'in-progress' | 'pending-verification' | 'resolved' | 'rejected';
export type IssueCategory = 'pothole' | 'garbage' | 'water-leakage' | 'streetlight' | 'drainage' | 'other';
export type Department = 'roads' | 'sanitation' | 'water' | 'electricity' | 'drainage' | 'general';

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  status: IssueStatus;
  location: {
    address: string;
    lat: number;
    lng: number;
  };
  images: string[];
  userId: string;
  userName: string;
  department: Department;
  assignedToDepartment?: boolean; // Whether admin has assigned this to department
  upvotes: number;
  upvotedBy: string[];
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
  resolutionNotes?: string;
  resolutionImages?: string[];
  citizenVerified?: boolean;
  citizenVerificationDate?: Date;
  citizenVerificationNotes?: string;
  comments: Comment[];
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: Date;
}

interface DataContextType {
  issues: Issue[];
  addIssue: (issue: Omit<Issue, 'id' | 'upvotes' | 'upvotedBy' | 'createdAt' | 'updatedAt' | 'comments'>) => void;
  updateIssueStatus: (id: string, status: IssueStatus, notes?: string, images?: string[]) => void;
  updateIssueDepartment: (id: string, department: Department) => void;
  assignIssueToDepartment: (id: string) => void; // New function to assign to department
  upvoteIssue: (id: string, userId: string) => void;
  addComment: (issueId: string, userId: string, userName: string, text: string) => void;
  citizenVerifyResolution: (id: string, userId: string, verified: boolean, notes?: string) => void;
  getIssueById: (id: string) => Issue | undefined;
  getIssuesByUser: (userId: string) => Issue[];
  getIssuesByDepartment: (department: Department) => Issue[];
  getIssueStats: () => {
    total: number;
    pending: number;
    acknowledged: number;
    inProgress: number;
    pendingVerification: number;
    resolved: number;
    rejected: number;
    byCategory: Record<IssueCategory, number>;
    byDepartment: Record<Department, number>;
  };
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

// Mock initial data
const initialIssues: Issue[] = [
  {
    id: '1',
    title: 'Large Pothole on Main Street',
    description: 'There is a large pothole near the intersection that is causing damage to vehicles.',
    category: 'pothole',
    status: 'in-progress',
    location: {
      address: 'Main Street, near City Hall',
      lat: 40.7128,
      lng: -74.0060,
    },
    images: [],
    userId: 'user-1',
    userName: 'John Doe',
    department: 'roads',
    assignedToDepartment: true,
    upvotes: 45,
    upvotedBy: ['user-2', 'user-3'],
    createdAt: new Date('2026-03-05'),
    updatedAt: new Date('2026-03-07'),
    comments: [
      {
        id: 'c1',
        userId: 'admin-1',
        userName: 'Admin User',
        text: 'We have assigned a team to fix this. Expected completion by March 12.',
        createdAt: new Date('2026-03-07'),
      },
    ],
  },
  {
    id: '2',
    title: 'Overflowing Garbage Bins',
    description: 'The garbage bins on Park Avenue have been overflowing for 3 days.',
    category: 'garbage',
    status: 'acknowledged',
    location: {
      address: 'Park Avenue, Block 5',
      lat: 40.7589,
      lng: -73.9851,
    },
    images: [],
    userId: 'user-2',
    userName: 'Jane Smith',
    department: 'sanitation',
    assignedToDepartment: true,
    upvotes: 78,
    upvotedBy: ['user-1', 'user-3', 'user-4'],
    createdAt: new Date('2026-03-06'),
    updatedAt: new Date('2026-03-08'),
    comments: [],
  },
  {
    id: '3',
    title: 'Broken Streetlight',
    description: 'The streetlight at corner of 5th and Oak has been non-functional for a week.',
    category: 'streetlight',
    status: 'resolved',
    location: {
      address: '5th & Oak Street',
      lat: 40.7484,
      lng: -73.9857,
    },
    images: [],
    userId: 'user-3',
    userName: 'Mike Johnson',
    department: 'electricity',
    assignedToDepartment: true,
    upvotes: 23,
    upvotedBy: ['user-1'],
    createdAt: new Date('2026-02-28'),
    updatedAt: new Date('2026-03-05'),
    resolvedAt: new Date('2026-03-05'),
    resolutionNotes: 'Streetlight has been repaired and is now functioning.',
    comments: [],
  },
  {
    id: '4',
    title: 'Water Leakage from Pipeline',
    description: 'Continuous water leakage from underground pipeline causing road damage.',
    category: 'water-leakage',
    status: 'pending',
    location: {
      address: 'Riverside Drive, Sector 12',
      lat: 40.7614,
      lng: -73.9776,
    },
    images: [],
    userId: 'user-4',
    userName: 'Sarah Williams',
    department: 'water',
    assignedToDepartment: true,
    upvotes: 102,
    upvotedBy: ['user-1', 'user-2', 'user-3'],
    createdAt: new Date('2026-03-08'),
    updatedAt: new Date('2026-03-08'),
    comments: [],
  },
  {
    id: '5',
    title: 'Blocked Drainage System',
    description: 'Drainage is completely blocked causing waterlogging during rain.',
    category: 'drainage',
    status: 'pending',
    location: {
      address: 'Green Valley Road',
      lat: 40.7282,
      lng: -74.0776,
    },
    images: [],
    userId: 'user-5',
    userName: 'David Brown',
    department: 'drainage',
    assignedToDepartment: true,
    upvotes: 56,
    upvotedBy: ['user-2', 'user-4'],
    createdAt: new Date('2026-03-09'),
    updatedAt: new Date('2026-03-09'),
    comments: [],
  },
  {
    id: '6',
    title: 'Broken Traffic Signal',
    description: 'Traffic signal is malfunctioning causing traffic issues.',
    category: 'other',
    status: 'pending-verification',
    location: {
      address: 'Central Square',
      lat: 40.7380,
      lng: -73.9855,
    },
    images: [],
    userId: 'user-1',
    userName: 'John Doe',
    department: 'electricity',
    assignedToDepartment: true,
    upvotes: 34,
    upvotedBy: ['user-2'],
    createdAt: new Date('2026-03-01'),
    updatedAt: new Date('2026-03-10'),
    resolvedAt: new Date('2026-03-10'),
    resolutionNotes: 'Traffic signal has been repaired and tested. All lights are now functioning properly.',
    comments: [
      {
        id: 'c2',
        userId: 'admin-1',
        userName: 'Admin User',
        text: 'Our team has completed the repair work. Please verify if the issue is resolved.',
        createdAt: new Date('2026-03-10'),
      },
    ],
  },
];

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [issues, setIssues] = useState<Issue[]>(initialIssues);

  const addIssue = (newIssue: Omit<Issue, 'id' | 'upvotes' | 'upvotedBy' | 'createdAt' | 'updatedAt' | 'comments'>) => {
    const issue: Issue = {
      ...newIssue,
      id: 'issue-' + Date.now(),
      upvotes: 0,
      upvotedBy: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      comments: [],
      assignedToDepartment: true, // Automatically assign to department when citizen reports
    };
    setIssues(prev => [issue, ...prev]);
  };

  const updateIssueStatus = (id: string, status: IssueStatus, notes?: string, images?: string[]) => {
    setIssues(prev =>
      prev.map(issue => {
        if (issue.id === id) {
          // When admin marks as "resolved", change status to "pending-verification"
          const actualStatus = status === 'resolved' ? 'pending-verification' : status;
          
          const updatedIssue = {
            ...issue,
            status: actualStatus,
            updatedAt: new Date(),
            ...(status === 'resolved' && {
              resolvedAt: new Date(),
              resolutionNotes: notes,
              resolutionImages: images,
            }),
          };
          
          // Send email notification for status change
          const userEmail = issue.userName.toLowerCase().replace(' ', '.') + '@example.com';
          
          if (status === 'resolved') {
            // Send pending verification notification
            emailService.sendPendingVerificationNotification(
              userEmail,
              issue.userName,
              issue.title,
              issue.id
            );
          } else {
            emailService.sendIssueUpdateNotification(
              userEmail,
              issue.userName,
              issue.title,
              issue.id,
              actualStatus,
              notes
            );
          }
          
          return updatedIssue;
        }
        return issue;
      })
    );
  };

  const updateIssueDepartment = (id: string, department: Department) => {
    setIssues(prev =>
      prev.map(issue =>
        issue.id === id
          ? { ...issue, department, updatedAt: new Date() }
          : issue
      )
    );
  };

  const assignIssueToDepartment = (id: string) => {
    setIssues(prev =>
      prev.map(issue =>
        issue.id === id
          ? { ...issue, assignedToDepartment: true, updatedAt: new Date() }
          : issue
      )
    );
  };

  const upvoteIssue = (id: string, userId: string) => {
    setIssues(prev =>
      prev.map(issue => {
        if (issue.id === id) {
          const hasUpvoted = issue.upvotedBy.includes(userId);
          return {
            ...issue,
            upvotes: hasUpvoted ? issue.upvotes - 1 : issue.upvotes + 1,
            upvotedBy: hasUpvoted
              ? issue.upvotedBy.filter(id => id !== userId)
              : [...issue.upvotedBy, userId],
          };
        }
        return issue;
      })
    );
  };

  const addComment = (issueId: string, userId: string, userName: string, text: string) => {
    setIssues(prev =>
      prev.map(issue =>
        issue.id === issueId
          ? {
              ...issue,
              comments: [
                ...issue.comments,
                {
                  id: 'comment-' + Date.now(),
                  userId,
                  userName,
                  text,
                  createdAt: new Date(),
                },
              ],
            }
          : issue
      )
    );
  };

  const citizenVerifyResolution = (id: string, userId: string, verified: boolean, notes?: string) => {
    console.log('DataContext: citizenVerifyResolution called', { id, userId, verified, notes });
    setIssues(prev =>
      prev.map(issue => {
        if (issue.id === id) {
          const updatedIssue = {
            ...issue,
            // If verified, mark as resolved; if not verified, reopen to in-progress
            status: verified ? 'resolved' : 'in-progress',
            citizenVerified: verified,
            citizenVerificationDate: new Date(),
            citizenVerificationNotes: notes,
            updatedAt: new Date(),
            // Clear resolution data if not verified
            ...(!verified && {
              resolvedAt: undefined,
              resolutionNotes: undefined,
              resolutionImages: undefined,
            }),
          };
          
          console.log('DataContext: Updated issue', updatedIssue);
          
          // Send email notification for citizen verification
          const userEmail = issue.userName.toLowerCase().replace(' ', '.') + '@example.com';
          
          emailService.sendCitizenVerificationNotification(
            userEmail,
            issue.userName,
            issue.title,
            issue.id,
            verified,
            notes
          );
          
          return updatedIssue;
        }
        return issue;
      })
    );
  };

  const getIssueById = (id: string) => issues.find(issue => issue.id === id);

  const getIssuesByUser = (userId: string) => issues.filter(issue => issue.userId === userId);

  const getIssuesByDepartment = (department: Department) =>
    issues.filter(issue => issue.department === department);

  const getIssueStats = () => {
    const stats = {
      total: issues.length,
      pending: 0,
      acknowledged: 0,
      inProgress: 0,
      pendingVerification: 0,
      resolved: 0,
      rejected: 0,
      byCategory: {
        pothole: 0,
        garbage: 0,
        'water-leakage': 0,
        streetlight: 0,
        drainage: 0,
        other: 0,
      } as Record<IssueCategory, number>,
      byDepartment: {
        roads: 0,
        sanitation: 0,
        water: 0,
        electricity: 0,
        drainage: 0,
        general: 0,
      } as Record<Department, number>,
    };

    issues.forEach(issue => {
      // Count by status
      if (issue.status === 'pending') stats.pending++;
      else if (issue.status === 'acknowledged') stats.acknowledged++;
      else if (issue.status === 'in-progress') stats.inProgress++;
      else if (issue.status === 'pending-verification') stats.pendingVerification++;
      else if (issue.status === 'resolved') stats.resolved++;
      else if (issue.status === 'rejected') stats.rejected++;

      // Count by category
      stats.byCategory[issue.category]++;

      // Count by department
      stats.byDepartment[issue.department]++;
    });

    return stats;
  };

  return (
    <DataContext.Provider
      value={{
        issues,
        addIssue,
        updateIssueStatus,
        updateIssueDepartment,
        assignIssueToDepartment,
        upvoteIssue,
        addComment,
        citizenVerifyResolution,
        getIssueById,
        getIssuesByUser,
        getIssuesByDepartment,
        getIssueStats,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};