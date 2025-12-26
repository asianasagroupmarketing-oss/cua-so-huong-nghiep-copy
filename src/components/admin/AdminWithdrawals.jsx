import React, { useState, useEffect, useCallback } from "react";
import { Withdrawal, User } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, X, Clock } from "lucide-react";
import { format } from "date-fns";

export default function AdminWithdrawals() {
    const [withdrawals, setWithdrawals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null);

    const loadWithdrawals = useCallback(async () => {
        setLoading(true);
        try {
            const data = await Withdrawal.list("-created_date");
            setWithdrawals(data);
        } catch (error) {
            console.error("Failed to load withdrawal requests:", error);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        loadWithdrawals();
    }, [loadWithdrawals]);

    const handleUpdate = async (withdrawal, status) => {
        setUpdating(withdrawal.id);
        try {
            await Withdrawal.update(withdrawal.id, { status });
            
            // If approving, deduct from user's total_earnings
            if (status === 'completed') {
                const users = await User.filter({ email: withdrawal.user_email });
                if (users.length > 0) {
                    const user = users[0];
                    const newEarnings = Math.max(0, (user.total_earnings || 0) - withdrawal.amount);
                    await User.update(user.id, { total_earnings: newEarnings });
                }
            }
            
            await loadWithdrawals(); // Refresh list
            alert(`Withdrawal ${status === 'completed' ? 'approved' : 'rejected'} successfully!`);
        } catch (error) {
            console.error("Failed to update withdrawal status:", error);
            alert("Update failed. Please try again.");
        }
        setUpdating(null);
    };

    if (loading) return <div className="text-center p-8 text-white">Loading withdrawal requests...</div>

    const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending');
    const processedWithdrawals = withdrawals.filter(w => w.status !== 'pending');

    return (
        <div className="space-y-6">
            {/* Pending Withdrawals */}
            <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Clock className="w-5 h-5" />
                        Pending Withdrawal Requests ({pendingWithdrawals.length})
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {pendingWithdrawals.length === 0 ? (
                        <p className="text-gray-300 text-center py-8">No pending withdrawal requests.</p>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow className="border-white/20">
                                    <TableHead className="text-white">User</TableHead>
                                    <TableHead className="text-white">Amount</TableHead>
                                    <TableHead className="text-white">UPI ID</TableHead>
                                    <TableHead className="text-white">Date</TableHead>
                                    <TableHead className="text-right text-white">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {pendingWithdrawals.map((w) => (
                                    <TableRow key={w.id} className="border-white/10">
                                        <TableCell>
                                            <div className="font-medium text-white">{w.user_email}</div>
                                            {w.tournament_title && <div className="text-sm text-gray-400">{w.tournament_title}</div>}
                                        </TableCell>
                                        <TableCell className="font-semibold text-green-400">₹{w.amount}</TableCell>
                                        <TableCell className="text-yellow-400">{w.upi_id}</TableCell>
                                        <TableCell className="text-gray-300">{format(new Date(w.created_date), "MMM d, yyyy")}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex gap-2 justify-end">
                                                <Button
                                                    size="sm"
                                                    className="bg-green-600 hover:bg-green-700"
                                                    onClick={() => handleUpdate(w, 'completed')}
                                                    disabled={updating === w.id}
                                                >
                                                    <Check className="w-4 h-4 mr-1"/> {updating === w.id ? "..." : "Approve"}
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    className="bg-red-600 hover:bg-red-700"
                                                    onClick={() => handleUpdate(w, 'rejected')}
                                                    disabled={updating === w.id}
                                                >
                                                    <X className="w-4 h-4 mr-1"/> {updating === w.id ? "..." : "Reject"}
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Processed Withdrawals */}
            {processedWithdrawals.length > 0 && (
                <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
                    <CardHeader>
                        <CardTitle className="text-white">Processed Withdrawals</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow className="border-white/20">
                                    <TableHead className="text-white">User</TableHead>
                                    <TableHead className="text-white">Amount</TableHead>
                                    <TableHead className="text-white">Status</TableHead>
                                    <TableHead className="text-white">Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {processedWithdrawals.map((w) => (
                                    <TableRow key={w.id} className="border-white/10">
                                        <TableCell className="font-medium text-white">{w.user_email}</TableCell>
                                        <TableCell className="font-semibold text-green-400">₹{w.amount}</TableCell>
                                        <TableCell>
                                            <Badge className={w.status === 'completed' ? 'bg-green-600' : 'bg-red-600'}>
                                                {w.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-gray-300">{format(new Date(w.created_date), "MMM d, yyyy")}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}