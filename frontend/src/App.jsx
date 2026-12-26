import AppRoutes from "@/routes/AppRoutes";

function App() {
    return (
        <main className="grid min-h-dvh place-items-center p-4">
            <div className="w-full max-w-[420px] rounded-lg border bg-card px-6 py-9 text-center text-card-foreground shadow-sm sm:p-10">
                <AppRoutes />
            </div>
        </main>
    );
}

export default App;
