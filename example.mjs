const slot = (day, start, end) => ({day, start, end});
export const sample = {
  creditCap: 10, travelMinutes: 15,
  unavailable: [slot('Tue','11:30','13:00')],
  courses: [
    {id:'DB-A',group:'DB',name:'Database systems • A',credits:4,priority:9,meetings:[slot('Mon','09:00','10:00'),slot('Wed','09:00','10:00')]},
    {id:'DB-B',group:'DB',name:'Database systems • B',credits:4,priority:8,meetings:[slot('Tue','09:00','10:00'),slot('Thu','09:00','10:00')]},
    {id:'QA-A',group:'QA',name:'Testing laboratory',credits:3,priority:8,meetings:[slot('Mon','10:05','11:20')]},
    {id:'WR-A',group:'WR',name:'Technical writing',credits:3,priority:6,meetings:[slot('Wed','11:00','12:00')]},
    {id:'ML-A',group:'ML',name:'Applied machine learning',credits:4,priority:10,meetings:[slot('Tue','11:00','12:00')]},
  ],
};
