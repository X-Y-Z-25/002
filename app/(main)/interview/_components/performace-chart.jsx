"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useEffect, useState } from "react";
import { format } from "date-fns";

export default function PerformanceChart({ assessments }) {
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    if (assessments) {
      // Sort assessments by date (oldest first) and create separate data series
      const sortedAssessments = [...assessments].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );

      // Group assessments by category and create separate data points
      const aptitudeData = [];
      const domainData = [];
      const communicationData = [];
      const completeTestData = [];

      sortedAssessments.forEach((assessment, index) => {
        const dataPoint = {
          attempt: index + 1,
          date: format(new Date(assessment.createdAt), "MMM dd"),
          timestamp: new Date(assessment.createdAt).getTime(),
          category: assessment.category,
          score: assessment.quizScore,
        };

        if (assessment.category === 'Aptitude') {
          aptitudeData.push({
            ...dataPoint,
            attempt: aptitudeData.length + 1,
          });
        } else if (assessment.category === 'Domain') {
          domainData.push({
            ...dataPoint,
            attempt: domainData.length + 1,
          });
        } else if (assessment.category === 'Communication') {
          communicationData.push({
            ...dataPoint,
            attempt: communicationData.length + 1,
          });
        } else if (assessment.category === 'Complete Test') {
          completeTestData.push({
            ...dataPoint,
            attempt: completeTestData.length + 1,
          });
        }
      });

      // Create combined data for the chart
      const maxAttempts = Math.max(
        aptitudeData.length,
        domainData.length,
        communicationData.length,
        completeTestData.length
      );

      const combinedData = [];
      for (let i = 0; i < maxAttempts; i++) {
        const dataPoint = {
          attempt: i + 1,
        };

        if (aptitudeData[i]) {
          dataPoint.aptitudeScore = aptitudeData[i].score;
          dataPoint.aptitudeDate = aptitudeData[i].date;
        }
        if (domainData[i]) {
          dataPoint.domainScore = domainData[i].score;
          dataPoint.domainDate = domainData[i].date;
        }
        if (communicationData[i]) {
          dataPoint.communicationScore = communicationData[i].score;
          dataPoint.communicationDate = communicationData[i].date;
        }
        if (completeTestData[i]) {
          dataPoint.completeTestScore = completeTestData[i].score;
          dataPoint.completeTestDate = completeTestData[i].date;
        }

        combinedData.push(dataPoint);
      }

      setChartData(combinedData);
    }
  }, [assessments]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="gradient-title text-3xl md:text-4xl">
          Performance Trends by Round
        </CardTitle>
        <CardDescription>Your quiz scores across different interview rounds over time</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[500px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="attempt" 
                label={{ value: 'Attempt Number', position: 'insideBottom', offset: -10 }}
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                domain={[0, 100]} 
                label={{ value: 'Score (%)', angle: -90, position: 'insideLeft', offset: 10 }}
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload?.length) {
                    return (
                      <div className="bg-background border rounded-lg p-3 shadow-md max-w-xs">
                        <p className="text-sm font-medium mb-2">Attempt {label}</p>
                        {payload.map((entry, index) => {
                          if (entry.value !== undefined && entry.value !== null) {
                            return (
                              <div key={index} className="flex justify-between items-center mb-1">
                                <span className="text-xs" style={{ color: entry.color }}>
                                  {entry.name}:
                                </span>
                                <span className="text-xs font-medium" style={{ color: entry.color }}>
                                  {entry.value}%
                                </span>
                              </div>
                            );
                          }
                          return null;
                        })}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend 
                verticalAlign="top" 
                height={36}
                wrapperStyle={{ paddingBottom: '10px' }}
              />
              <Line
                type="monotone"
                dataKey="aptitudeScore"
                name="Aptitude"
                stroke="#2563eb"
                strokeWidth={3}
                dot={{ fill: "#2563eb", strokeWidth: 2, r: 5 }}
                activeDot={{ r: 7 }}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="domainScore"
                name="Domain"
                stroke="#059669"
                strokeWidth={3}
                dot={{ fill: "#059669", strokeWidth: 2, r: 5 }}
                activeDot={{ r: 7 }}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="communicationScore"
                name="Communication"
                stroke="#facc15"
                strokeWidth={3}
                dot={{ fill: "#facc15", strokeWidth: 2, r: 5 }}
                activeDot={{ r: 7 }}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="completeTestScore"
                name="Complete Test"
                stroke="#fb923c"
                strokeWidth={3}
                dot={{ fill: "#fb923c", strokeWidth: 2, r: 5 }}
                activeDot={{ r: 7 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
