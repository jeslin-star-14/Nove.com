package com.cadence.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.scheduling.annotation.SchedulingConfigurer;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;
import org.springframework.scheduling.config.ScheduledTaskRegistrar;

/**
 * Thread-pool configuration for all {@code @Scheduled} tasks in the
 * Cadence platform.
 *
 * <p>Spring Boot's default scheduler uses a single-threaded executor,
 * which means one slow or blocked task (e.g. a database-heavy
 * subscription expiry sweep) will delay every other scheduled job —
 * including time-sensitive reminder emails and token-cleanup runs.
 * This configuration replaces that default with a fixed-size pool so
 * tasks are dispatched concurrently.
 *
 * <p>Cadence's scheduled tasks and their rough execution cadence:
 * <ul>
 *   <li>{@code SubscriptionScheduler.checkExpiredSubscriptions}   — daily at 00:05</li>
 *   <li>{@code SubscriptionScheduler.sendSubscriptionReminders}   — daily at 09:00</li>
 *   <li>{@code SubscriptionScheduler.blockOverdueSubscriptions}   — daily at 00:30</li>
 *   <li>{@code TokenCleanupScheduler.purgeExpiredRefreshTokens}   — every 6 hours</li>
 *   <li>{@code TempFileCleanupScheduler.deleteStagedUploads}      — every 2 hours</li>
 *   <li>{@code NotificationScheduler.processQueuedNotifications}  — every 30 seconds</li>
 * </ul>
 *
 * <p>A pool of 6 threads — one per concurrent task at peak — is
 * sufficient for the current job count while keeping heap and CPU
 * overhead negligible on a single-instance deployment. Raise the pool
 * size if additional scheduled jobs are added in future.
 */
@Configuration
public class SchedulerConfig implements SchedulingConfigurer {

    private static final int SCHEDULER_POOL_SIZE = 6;
    private static final String THREAD_NAME_PREFIX = "cadence-scheduler-";

    @Override
    public void configureTasks(ScheduledTaskRegistrar registrar) {
        registrar.setTaskScheduler(taskScheduler());
    }

    /**
     * Declares the shared {@link TaskScheduler} bean so it can also be
     * injected explicitly by services that need to submit one-off
     * delayed tasks at runtime (e.g. scheduling a grace-period block
     * 7 days after a subscription expires at a specific timestamp).
     */
    @Bean(name = "taskScheduler")
    public TaskScheduler taskScheduler() {
        ThreadPoolTaskScheduler scheduler = new ThreadPoolTaskScheduler();
        scheduler.setPoolSize(SCHEDULER_POOL_SIZE);
        scheduler.setThreadNamePrefix(THREAD_NAME_PREFIX);

        // Do not cancel tasks that are already running when the context shuts down;
        // let them finish so subscription state transitions complete cleanly.
        scheduler.setWaitForTasksToCompleteOnShutdown(true);
        scheduler.setAwaitTerminationSeconds(60);

        // Log but do not suppress uncaught exceptions so failures appear
        // in application logs and can be monitored/alerted on.
        scheduler.setErrorHandler(throwable ->
            org.slf4j.LoggerFactory
                .getLogger(SchedulerConfig.class)
                .error("[Scheduler] Uncaught exception in scheduled task", throwable));

        scheduler.initialize();
        return scheduler;
    }
}